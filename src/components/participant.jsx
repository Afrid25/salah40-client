"use client";

import { useState } from "react";
import { Award, ChartLine, Settings as SettingsIcon } from "lucide-react";
import { MosqueScene } from "@/components/mosque-scene";
import { Empty, Loaded, Panel, Segmented } from "@/components/parts";
import { CampaignDay, PersonalDay } from "@/components/prayer-day";
import { ProfileCard, ProfileLinks, Settings, SignOutButton } from "@/components/profile";
import { CountsTable, currentCycle, loadProgress, Progress } from "@/components/progress";
import { MyScore, Ranking } from "@/components/ranking";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { useLoad, useText } from "@/lib/hooks";

const PROFILE_ROWS = [
  { href: "#progress", icon: ChartLine, label: "myProgress" },
  { href: "#settings", icon: SettingsIcon, label: "settings" },
];

/** Their campaigns, newest first, and which to show. The real name in the answer is left unread. */
async function loadHome() {
  const [{ today, cycles }, enrollments] = await Promise.all([api.get("/cycles"), api.get("/enrollments?limit=100")]);
  const mine = cycles
    .map((cycle) => ({ cycle, enrollment: enrollments.find((e) => e.cycleId === cycle._id) }))
    .filter(({ enrollment }) => enrollment);
  const cycle = currentCycle(mine.map((m) => m.cycle));
  const { publicName, publicCode, code } = enrollments[0]?.participantId ?? {};
  return {
    today, cycle, publicName, publicCode, code,
    enrollment: mine.find((m) => m.cycle === cycle)?.enrollment,
    past: mine.filter((m) => m.cycle !== cycle && m.cycle.state !== "SCHEDULED"),
    finished: mine.map((m) => m.cycle).filter((c) => c.state === "FINALIZED" && c.awards?.length > 0),
  };
}

/** Awards they have really won: a finished campaign that had one for their rank. */
async function loadAwards(finished) {
  const won = await Promise.all(finished.map(async (cycle) => {
    const rank = (await api.get(`/cycles/${cycle._id}/top`)).find((p) => p.mine)?.rank;
    const award = cycle.awards.find((a) => a.rank === rank);
    return award && { cycle: cycle.number, title: award.title };
  }));
  return won.filter(Boolean);
}

function MilestonePopup({ enrollmentId }) {
  const { t } = useText();
  const [closed, setClosed] = useState(false);
  const found = useLoad(`milestones|${enrollmentId}`, () => api.get(`/enrollments/${enrollmentId}/milestones`));
  const best = found.data?.at(-1);
  function close() {
    setClosed(true);
    api.post(`/enrollments/${enrollmentId}/milestones/seen`).catch(() => {});
  }
  return (
    <Dialog open={Boolean(best) && !closed} onOpenChange={(open) => !open && close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-center text-2xl leading-relaxed">{best && t("congrats", { n: best.runLength })}</DialogTitle>
          <DialogDescription className="text-center text-base leading-relaxed">{t("congratsBody")}</DialogDescription>
        </DialogHeader>
        <Button onClick={close}>{t("close")}</Button>
      </DialogContent>
    </Dialog>
  );
}

function Greeting({ name }) {
  const { t } = useText();
  return (
    <section className="relative isolate flex min-h-40 items-center overflow-hidden rounded-2xl p-5 ring-1 ring-foreground/10">
      <MosqueScene variant="card" className="-z-10" />
      <div className="w-1/2">
        <p className="text-lg leading-relaxed font-bold">{t("greeting")}</p>
        {name && <p className="leading-relaxed font-semibold break-words">{name}</p>}
        <p className="text-sm leading-relaxed">{t("motto")}</p>
      </div>
    </section>
  );
}

function Today({ home: { today, cycle, enrollment, publicName } }) {
  const { t } = useText();
  return (
    <>
      <MilestonePopup enrollmentId={enrollment._id} />
      <Greeting name={publicName} />
      <CampaignDay enrollmentId={enrollment._id} today={today} cycle={cycle} isSummary />
      <a href="#progress" className={buttonVariants()}>{t("fullRecord")}</a>
    </>
  );
}

function PastCampaign({ cycle, enrollment }) {
  const { t, day } = useText();
  const progress = useLoad(`past|${enrollment._id}`, () => loadProgress(enrollment._id));
  return (
    <Panel title={t("cycle", { n: cycle.number })}>
      <p className="text-sm leading-relaxed text-muted-foreground">{day(cycle.startDate)} – {day(cycle.endDate)}</p>
      <Loaded from={progress}>{({ counts }) => <CountsTable counts={counts} />}</Loaded>
    </Panel>
  );
}

function MyProgress({ home: { today, enrollment, past } }) {
  const { t } = useText();
  const [tab, setTab] = useState("current");
  return (
    <>
      {past.length > 0 && (
        <Segmented label={t("campaign")} value={tab} onChange={setTab}
          options={[{ value: "current", label: t("thisCampaign") }, { value: "past", label: t("pastCampaigns") }]} />
      )}
      {tab === "past"
        ? past.map((p) => <PastCampaign key={p.cycle._id} {...p} />)
        : <Progress enrollmentId={enrollment._id} today={today} role="PARTICIPANT" />}
    </>
  );
}

function MyAwards({ awards }) {
  const { t } = useText();
  return (
    <Panel title={t("myAwards")}>
      <ul className="divide-y">
        {awards.map((a) => (
          <li key={a.cycle} className="flex items-center gap-3 py-2 leading-relaxed">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground"><Award aria-hidden="true" className="size-5" /></span>
            {a.title} · {t("cycle", { n: a.cycle })}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Profile({ home: { publicName, publicCode, code, finished } }) {
  const { t } = useText();
  const awards = useLoad("awards", () => loadAwards(finished));
  return (
    <>
      <ProfileCard name={publicName ?? publicCode ?? t("userAccount")} detail={code} badge={t("eligibility")} />
      {awards.data?.length > 0 && <MyAwards awards={awards.data} />}
      <ProfileLinks rows={PROFILE_ROWS} />
      <SignOutButton />
    </>
  );
}

export function ParticipantHome({ user, view }) {
  const { t } = useText();
  const home = useLoad("participant", loadHome);
  if (view === "settings") return <Settings user={user} />;
  return (
    <Loaded from={home}>{(data) => {
      if (view === "profile") return <Profile home={data} />;
      if (!data.enrollment || data.cycle.state === "SCHEDULED") return <Empty>{t("noCycle")}</Empty>;
      if (view === "progress") return <MyProgress home={data} />;
      if (view === "ranking") return <><Ranking cycle={data.cycle} /><MyScore enrollmentId={data.enrollment._id} /></>;
      return <Today home={data} />;
    }}</Loaded>
  );
}

export function TrackerHome() {
  const { t } = useText();
  const prayers = useLoad("tracker", () => api.get("/tracker/prayers?limit=100"));
  const [seen, setSeen] = useState(null);
  if (prayers.data && prayers.data !== seen) setSeen(prayers.data);
  const data = prayers.data ?? seen;
  if (!data) return <Loaded from={prayers}>{() => null}</Loaded>;
  return (
    <>
      <Panel title={t("mosqueVsHome")}><CountsTable counts={data.counts} /></Panel>
      <Panel title={t("trackerTitle")}><PersonalDay data={data} reload={prayers.reload} /></Panel>
    </>
  );
}
