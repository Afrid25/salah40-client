"use client";

import { useState } from "react";
import { Check, ChevronRight, Search, Settings as SettingsIcon, X } from "lucide-react";
import { Empty, ErrorNote, Field, Form, Loaded, Panel } from "@/components/parts";
import { AddParticipant, useCycles } from "@/components/participants";
import { TodayDots } from "@/components/prayer-day";
import { placeKey } from "@/components/prayer-states";
import { ProfileCard, ProfileLinks, Settings, SignOutButton } from "@/components/profile";
import { currentCycle, Progress } from "@/components/progress";
import { Ranking } from "@/components/ranking";
import { ReplaceAuthenticator } from "@/components/recovery";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { api } from "@/lib/api";
import { useAction, useLoad, useText } from "@/lib/hooks";

const PAGE_SIZE = 100; // the most the server sends at once
const SHOWN_AT_ONCE = 20; // each card asks for its own day, so they are not all shown together
const REQUEST_LIMIT = 50;
const PROFILE_ROWS = [{ href: "#settings", icon: SettingsIcon, label: "settings" }];

const loadRequests = () => api.get(`/requests?limit=${REQUEST_LIMIT}`);

/** Every child of this mentor's, so the search covers all of them. */
async function loadChildren(cycleId) {
  const get = (page) => api.page(`/enrollments?cycleId=${cycleId}&limit=${PAGE_SIZE}&page=${page}`);
  const first = await get(1);
  const pages = Math.ceil(first.meta.total / PAGE_SIZE);
  const rest = await Promise.all(Array.from({ length: Math.max(pages - 1, 0) }, (_, i) => get(i + 2)));
  return [first, ...rest].flatMap((p) => p.data);
}

const matches = ({ participantId: p }, query) => `${p.displayName} ${p.code}`.normalize("NFC").toLowerCase().includes(query.normalize("NFC").trim().toLowerCase());

function Figure({ label, value }) {
  return (
    <div className="flex flex-col-reverse justify-end text-center">
      <dt className="text-sm leading-relaxed text-muted-foreground">{label}</dt>
      <dd className="text-3xl leading-normal font-bold">{value}</dd>
    </div>
  );
}

function Summary({ count }) {
  const { t, num } = useText();
  const requests = useLoad("requests", loadRequests);
  const waiting = requests.data?.length;
  return (
    <Card>
      <CardContent>
        <dl className="grid grid-cols-2 divide-x">
          <Figure label={t("myParticipants")} value={num(count)} />
          <Figure label={t("toReview")} value={waiting === undefined ? "–" : `${num(waiting)}${waiting === REQUEST_LIMIT ? "+" : ""}`} />
        </dl>
      </CardContent>
    </Card>
  );
}

function ChildCard({ enrollment, date, onOpen }) {
  const { t } = useText();
  const { displayName, code, consentStatus, archivedAt } = enrollment.participantId;
  return (
    <li>
      <button type="button" disabled={Boolean(archivedAt)} onClick={onOpen}
        className="flex w-full items-center gap-3 rounded-xl border bg-card p-4 text-left hover:border-info focus-visible:outline-2 disabled:opacity-60">
        <span className="grid min-w-0 flex-1 gap-1 leading-relaxed">
          <span className="font-semibold break-words">{displayName} <span className="text-sm font-normal text-muted-foreground">{code}</span></span>
          {consentStatus === "GRANTED" ? <TodayDots enrollmentId={enrollment._id} date={date} /> : <Badge variant="secondary">{t("consentNeeded")}</Badge>}
        </span>
        <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
      </button>
    </li>
  );
}

function ChildSheet({ enrollment, today, close }) {
  const { t } = useText();
  return (
    <Sheet open onOpenChange={(open) => !open && close()}>
      <SheetContent showCloseButton={false} className="gap-0 overflow-y-auto bg-background data-[side=right]:w-full data-[side=right]:sm:max-w-xl">
        <SheetHeader className="sticky top-0 z-10 flex-row items-center justify-between gap-3 border-b bg-card pt-[max(1rem,env(safe-area-inset-top))]">
          <div className="min-w-0">
            <SheetTitle className="leading-relaxed break-words">{enrollment.participantId.displayName}</SheetTitle>
            <SheetDescription>{enrollment.participantId.code}</SheetDescription>
          </div>
          <Button variant="ghost" onClick={close}><X aria-hidden="true" />{t("close")}</Button>
        </SheetHeader>
        <div className="p-4"><Progress enrollmentId={enrollment._id} today={today} role="MENTOR" /></div>
      </SheetContent>
    </Sheet>
  );
}

function Children({ list, date, onOpen }) {
  const { t } = useText();
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(SHOWN_AT_ONCE);
  const found = list.filter((e) => matches(e, query));
  return (
    <section className="grid gap-3">
      <h2 className="text-lg leading-relaxed font-semibold">{t("participants")}</h2>
      <Field label={t("search")} icon={Search} type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
      {found.length === 0 && <Empty>{t(list.length === 0 ? "noParticipants" : "notFound")}</Empty>}
      <ul className="grid gap-2">
        {found.slice(0, shown).map((e) => <ChildCard key={e._id} enrollment={e} date={date} onOpen={() => onOpen(e)} />)}
      </ul>
      {found.length > shown && <Button variant="outline" onClick={() => setShown(shown + SHOWN_AT_ONCE)}>{t("showMore")}</Button>}
    </section>
  );
}

function People({ today, cycle }) {
  const { t } = useText();
  const [open, setOpen] = useState(null);
  const [version, setVersion] = useState(0); // a closed sheet may have changed a child's day or name
  const children = useLoad(`children|${cycle._id}|${version}`, () => loadChildren(cycle._id));
  const refresh = () => { setOpen(null); setVersion(version + 1); };
  const lastDay = today < cycle.endDate ? today : cycle.endDate;
  return (
    <>
      <Loaded from={children} empty={t("noParticipants")}>{(list) => (
        <>
          <Summary count={list.length} />
          <Children list={list} date={lastDay} onOpen={setOpen} />
        </>
      )}</Loaded>
      {open && <ChildSheet enrollment={open} today={today} close={refresh} />}
      {today <= cycle.endDate && <Panel title={t("addParticipant")}><AddParticipant cycle={cycle} onDone={refresh} /></Panel>}
    </>
  );
}

function ReviewItem({ item, done }) {
  const { t, day } = useText();
  const action = useAction();
  const [rejecting, setRejecting] = useState(false);
  const send = (body) => api.post(`/requests/${item._id}/review`, body).then(done);
  const person = item.enrollmentId.participantId;
  return (
    <li className="grid gap-3 rounded-xl border bg-card p-4">
      <div className="leading-relaxed">
        <p className="font-semibold">{person.displayName} <span className="text-sm font-normal text-muted-foreground">{person.code}</span></p>
        <p className="flex flex-wrap items-center gap-2">
          {t(item.prayer)} · {day(item.date)}
          {item.late && <Badge variant="outline" className="border-late text-late">{t("late")}</Badge>}
        </p>
        <p className="text-sm text-muted-foreground">{t(placeKey(item))}</p>
      </div>
      {rejecting ? (
        <>
          <Form action={action} submitLabel={t("reject")} onSubmit={(v) => send({ ...v, decision: "REJECTED" })}>
            <Field label={t("reason")} name="reason" minLength={3} required />
          </Form>
          <Button variant="ghost" onClick={() => { action.clear(); setRejecting(false); }}>{t("cancel")}</Button>
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2">
            <Button className="min-h-13 text-base" disabled={action.busy} onClick={() => action.run(() => send({ decision: "ACCEPTED" }))}><Check aria-hidden="true" />{t("accept")}</Button>
            <Button variant="outline" className="min-h-13 text-base" onClick={() => setRejecting(true)}><X aria-hidden="true" />{t("reject")}</Button>
          </div>
          <ErrorNote error={action.error} />
        </>
      )}
    </li>
  );
}

function ReviewQueue() {
  const { t } = useText();
  const requests = useLoad("queue", loadRequests);
  return (
    <>
      <h2 className="text-lg leading-relaxed font-semibold">{t("toReview")}</h2>
      <Loaded from={requests}>{(list) => (
        <ul className="grid gap-3">{list.map((r) => <ReviewItem key={r._id} item={r} done={requests.reload} />)}</ul>
      )}</Loaded>
    </>
  );
}

function Profile({ user, onReload }) {
  const { t } = useText();
  return (
    <>
      <ProfileCard name={user.name} badge={t("mentor")} />
      <ProfileLinks rows={PROFILE_ROWS} />
      <ReplaceAuthenticator onDone={onReload} />
      <SignOutButton />
    </>
  );
}

export function MentorHome({ user, view, onReload }) {
  const { t } = useText();
  const cycles = useCycles();
  if (view === "settings") return <Settings user={user} />;
  if (view === "profile") return <Profile user={user} onReload={onReload} />;
  if (view === "verify") return <ReviewQueue />;
  return (
    <Loaded from={cycles}>{({ today, cycles: list }) => {
      const cycle = currentCycle(list);
      if (!cycle) return <Empty>{t("noCampaign")}</Empty>;
      return view === "ranking" ? <Ranking cycle={cycle} /> : <People today={today} cycle={cycle} />;
    }}</Loaded>
  );
}
