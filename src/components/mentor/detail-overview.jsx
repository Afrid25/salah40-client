"use client";

import { Award } from "lucide-react";
import { Loaded, Panel } from "@/components/parts";
import { loadDay } from "@/components/prayer-day";
import { PRAYERS, readPrayer, StateMark, STATES } from "@/components/prayer-states";
import { CampaignRing, CountsTable, MILESTONE_DAYS, StreakCard } from "@/components/progress";
import { Card, CardContent } from "@/components/ui/card";
import { useLoad, useText } from "@/lib/hooks";

/** The next whole run of MILESTONE_DAYS, and how far off it is. Mirrors the confirmed rule. */
export function nextMilestone(streakDays) {
  const target = (Math.floor(streakDays / MILESTONE_DAYS) + 1) * MILESTONE_DAYS;
  return { target, left: target - streakDays };
}

function TodayPrayers({ enrollmentId, date, version }) {
  const { t, day: showDay } = useText();
  const day = useLoad(`overview|${enrollmentId}|${date}|${version}`, () => loadDay(enrollmentId, date));
  return (
    <Panel title={t("todayPrayers")}>
      <p className="-mt-2 text-sm leading-relaxed text-muted-foreground">{showDay(date)}</p>
      <Loaded from={day}>{(d) => (
        <ul className="grid grid-cols-5 gap-1 text-center">
          {PRAYERS.map((prayer) => {
            const { state } = readPrayer(prayer, d);
            return (
              <li key={prayer} className="grid justify-items-center gap-1 rounded-lg bg-muted/60 px-0.5 py-2 text-caption leading-relaxed">
                <StateMark state={state} />
                <span className="font-medium">{t(prayer)}</span>
                <span className="sr-only">{t(STATES[state].label)}</span>
              </li>
            );
          })}
        </ul>
      )}</Loaded>
    </Panel>
  );
}

function MilestoneCard({ streakDays }) {
  const { t } = useText();
  const { target, left } = nextMilestone(streakDays);
  return (
    <Card>
      <CardContent className="flex items-center gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground"><Award aria-hidden="true" className="size-6" /></span>
        <div className="leading-relaxed">
          <h2 className="text-sm text-muted-foreground">{t("nextMilestone")}</h2>
          <p className="text-lg font-bold">{t("milestoneLeft", { n: target, left })}</p>
        </div>
      </CardContent>
    </Card>
  );
}

/** Where they stand: campaign day, today's five, streak, next milestone, and mosque against home. */
export function Overview({ enrollmentId, progress, today, version }) {
  const { t } = useText();
  const { cycle, streak, counts } = progress;
  const date = today < cycle.endDate ? today : cycle.endDate;
  return (
    <div className="grid gap-4">
      <CampaignRing cycle={cycle} today={today} />
      <TodayPrayers enrollmentId={enrollmentId} date={date} version={version} />
      <div className="grid gap-4 sm:grid-cols-2">
        <StreakCard streak={streak} />
        <MilestoneCard streakDays={streak.days} />
      </div>
      <Panel title={t("mosqueVsHome")}><CountsTable counts={counts} /></Panel>
    </div>
  );
}
