"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search, UserPlus } from "lucide-react";
import { useMentor, WithCycle } from "@/components/mentor/mentor-shell";
import { PageHeader } from "@/components/mentor/page-header";
import { ParticipantRow, ROW_GRID } from "@/components/mentor/participant-row";
import { isRecorded, Toast, useQuickAttendance } from "@/components/mentor/quick-attendance";
import { WaqtSummary } from "@/components/mentor/waqt-summary";
import { Empty, Field, Loaded, Segmented } from "@/components/parts";
import { PRAYERS, readPrayer } from "@/components/prayer-states";
import { currentCycle } from "@/components/progress";
import { Button, buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useLoad, useText } from "@/lib/hooks";
import { withLinks } from "@/lib/links";
import { ADD } from "@/lib/mentor-routes";
import { dhakaToday, useMinute, usePrayerTimes, waqtNow } from "@/lib/prayer-clock";
import { useFlip } from "@/lib/use-flip";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 100; // the most the server sends at once
const SHOWN_AT_ONCE = 20;
const AWAITING = new Set(["waiting", "qazaWaiting"]);

/** Everyone in the cycle, however many pages that takes, and the day shown. */
export async function loadRoster(cycleId) {
  const get = (page) => api.page(`/roster?cycleId=${cycleId}&limit=${PAGE_SIZE}&page=${page}`);
  const first = await get(1);
  const pages = Math.ceil(first.meta.total / PAGE_SIZE);
  const rest = await Promise.all(Array.from({ length: Math.max(pages - 1, 0) }, (_, i) => get(i + 2)));
  const { date, total, prayers } = first.meta;
  return { list: withLinks([first, ...rest].flatMap((p) => p.data), "participant"), date, total, prayers };
}

const hasWaiting = ({ day }) => PRAYERS.some((p) => AWAITING.has(readPrayer(p, day).state));
const FILTERS = {
  all: () => true,
  noLogin: (e) => e.username === null,
  toReview: hasWaiting,
};
const FILTER_LABELS = { all: "filterAll", noLogin: "filterNoLogin", toReview: "filterToReview" };

const simple = (text) => text.normalize("NFC").trim().toLowerCase();
const matches = ({ participant, username }, query) => simple(`${participant?.displayName ?? ""} ${username ?? ""}`).includes(simple(query));

/** The roster of the cycle a mentor works in now. Shared by the list and the Verify page. */
export function useRoster() {
  const { cycles } = useMentor();
  const cycleId = cycles.data && currentCycle(cycles.data.cycles)?._id;
  return useLoad(`roster|${cycleId}`, () => (cycleId ? loadRoster(cycleId) : Promise.resolve(null)));
}

function AddLink({ label, className }) {
  return <Link href={ADD} className={cn(buttonVariants(), "min-h-11", className)}><UserPlus aria-hidden="true" />{label}</Link>;
}

function TableHead() {
  const { t } = useText();
  return (
    <div aria-hidden="true" className="hidden gap-3 border-b px-3 pb-2 text-sm text-muted-foreground md:flex">
      <span className="w-11 shrink-0" />
      <span className={cn("grid flex-1", ROW_GRID)}><span>{t("name")}</span><span>{t("username")}</span><span>{t("todayPrayers")}</span></span>
      <span className="w-80 shrink-0" />
    </div>
  );
}

function Filters({ list, filter, setFilter }) {
  const { t, num } = useText();
  const options = Object.keys(FILTERS).map((value) => ({ value, label: `${t(FILTER_LABELS[value])} (${num(list.filter(FILTERS[value]).length)})` }));
  return <Segmented label={t("filter")} options={options} value={filter} onChange={setFilter} />;
}

function Roster({ list, date, total, prayers }) {
  const { t } = useText();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [waqt, setWaqt] = useState(null);
  const [sortChoice, setSortChoice] = useState(null);
  const [shown, setShown] = useState(SHOWN_AT_ONCE);
  const now = useMinute();
  const times = usePrayerTimes(date);
  const today = dhakaToday(now);
  const { current, next } = waqtNow({ date, today, times, now });
  const quick = useQuickAttendance({ date, current });
  const listRef = useRef(null);
  useFlip(listRef);
  // Not yet recorded first is on while a waqt is running, until the mentor chooses otherwise.
  const isRemainingFirst = sortChoice ?? Boolean(current);
  const found = list.map(quick.view)
    .filter((e) => FILTERS[filter](e) && matches(e, query) && (!waqt || !isRecorded(e.day, waqt)));
  const ordered = isRemainingFirst && current ? found.toSorted((x, y) => isRecorded(x.day, current) - isRecorded(y.day, current)) : found;
  return (
    <section aria-label={t("participants")} className="grid gap-3">
      <WaqtSummary counts={prayers} total={total} extra={quick.extra} date={date} today={today} times={times} now={now} current={current} picked={waqt} onPick={setWaqt} />
      <Field label={t("searchNameOrUsername")} icon={Search} type="search" value={query} autoComplete="off" onChange={(e) => setQuery(e.target.value)} />
      <Filters list={list} filter={filter} setFilter={setFilter} />
      {current && <Button variant={isRemainingFirst ? "default" : "outline"} aria-pressed={isRemainingFirst} className="min-h-12" onClick={() => setSortChoice(!isRemainingFirst)}>{t("remainingFirst")}</Button>}
      {found.length === 0 ? <Empty>{t("notFound")}</Empty> : (
        <div className="md:rounded-xl md:border md:bg-card md:pt-3">
          <TableHead />
          <ul ref={listRef} className="grid gap-2 md:gap-0 md:divide-y">
            {ordered.slice(0, shown).map((e) => (
              <ParticipantRow key={e._id} entry={e} quick={{ current, next, isSaving: quick.isMarked(e._id), isQueued: quick.isQueued(e._id), error: quick.errors[e._id], onRecord: () => quick.record(e) }} />
            ))}
          </ul>
        </div>
      )}
      {found.length > shown && <Button variant="outline" onClick={() => setShown(shown + SHOWN_AT_ONCE)}>{t("showMore")}</Button>}
      <Toast toast={quick.toast} onClose={quick.closeToast} />
    </section>
  );
}

function NoneYet() {
  const { t } = useText();
  return (
    <div className="grid justify-items-center gap-2">
      <Empty>{t("noParticipants")}</Empty>
      <AddLink label={t("addFirst")} />
    </div>
  );
}

export function ParticipantListPage() {
  const { t } = useText();
  const roster = useRoster();
  const now = useMinute();
  const [openedOn] = useState(() => dhakaToday(Date.now()));
  const isNewDay = dhakaToday(now) !== openedOn;
  const { reload } = roster;
  useEffect(() => {
    if (isNewDay) reload();
  }, [isNewDay, reload]);
  const total = roster.data?.list.length;
  const title = total === undefined ? t("allParticipants") : t("allParticipantsCount", { n: total });
  return (
    <>
      <PageHeader title={title} action={<AddLink label={t("addNew")} className="w-full sm:w-auto" />} />
      <WithCycle>{() => (
        <Loaded from={roster}>{(data) => (data.list.length === 0 ? <NoneYet /> : <Roster key={data.date} {...data} />)}</Loaded>
      )}</WithCycle>
    </>
  );
}
