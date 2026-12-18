"use client";

import { CountsSkeleton } from "@/components/feed/feed-skeletons";
import { WaqtSummary } from "@/components/mentor/waqt-summary";
import { Loaded, Panel } from "@/components/parts";
import { api } from "@/lib/api";
import { useLoad, useText } from "@/lib/hooks";
import { dhakaToday, useMinute, usePrayerTimes, waqtNow } from "@/lib/prayer-clock";

/** Today's attendance by prayer: totals only. A child sees no names, and the server sends none. */
export function TodayCounts() {
  const { t } = useText();
  const counts = useLoad("today-counts", () => api.get("/feed/today-counts"));
  return (
    <Panel title={t("todayAttendance")}>
      <Loaded from={counts} loading={<CountsSkeleton />} empty={t("none")}>{(data) => (data ? <Counts data={data} /> : <p className="text-muted-foreground">{t("none")}</p>)}</Loaded>
    </Panel>
  );
}

function Counts({ data: { date, total, prayers } }) {
  const { t } = useText();
  const now = useMinute();
  const times = usePrayerTimes(date);
  const today = dhakaToday(now);
  const { current } = waqtNow({ date, today, times, now });
  return (
    <>
      <p className="text-sm leading-relaxed text-muted-foreground">{t("waqtSummaryHelp")}</p>
      <WaqtSummary counts={prayers} total={total} extra={() => 0} date={date} today={today} times={times} now={now} current={current} />
    </>
  );
}
