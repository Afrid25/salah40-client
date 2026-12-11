"use client";

import { useState } from "react";
import { Flame, House } from "lucide-react";
import { MosqueIcon } from "@/components/brand-icons";
import { CampaignDay } from "@/components/prayer-day";
import { Field, Form, Loaded, Panel, ProgressRing } from "@/components/parts";
import { QazaList } from "@/components/qaza";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import { cycleDay } from "@/lib/dates";
import { useAction, useLoad, useText } from "@/lib/hooks";

// From the confirmed rules: five mosque prayers a day, this many days running.
const MILESTONE_DAYS = 7;

export const loadProgress = (enrollmentId) => api.get(`/enrollments/${enrollmentId}/progress`);

/** Which cycle to show: the one running, else the last to end, else the next. */
export const currentCycle = (cycles) => cycles.find((c) => c.state === "ACTIVE") ?? cycles.find((c) => c.state === "ENDED") ?? cycles[0];

function CampaignRing({ cycle, today }) {
  const { t, num, day: showDay } = useText();
  const { day, total } = cycleDay(cycle, today);
  return (
    <Card>
      <CardContent className="flex items-center gap-5">
        <ProgressRing value={day} max={total} label={t("campaignDay", { n: day, total })}>
          <span className="block text-2xl font-bold">{num(day)}</span>
          <span className="text-sm text-muted-foreground">/ {num(total)}</span>
        </ProgressRing>
        <div>
          <h2 className="text-lg leading-relaxed font-semibold">{t("cycle", { n: cycle.number })}</h2>
          <p className="text-sm leading-relaxed">{t("campaignDay", { n: day, total })}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">{showDay(cycle.startDate)} – {showDay(cycle.endDate)}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function StreakCard({ streak }) {
  const { t } = useText();
  return (
    <Card>
      <CardContent className="flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground"><Flame aria-hidden="true" className="size-6" /></span>
        <div className="text-sm leading-relaxed">
          <h2 className="leading-relaxed text-muted-foreground">{t("streak")}</h2>
          <p className="text-2xl leading-normal font-bold">{t("days", { n: streak.days })}</p>
          {streak.provisional && <p className="text-late">{t("provisional", { n: streak.awaitingDays })}</p>}
          <p className="text-muted-foreground">{t("milestoneRule", { n: MILESTONE_DAYS })}</p>
        </div>
      </CardContent>
    </Card>
  );
}

const COUNT_ROWS = [
  { id: "mosque", icon: MosqueIcon, label: "mosqueCount" },
  { id: "home", icon: House, label: "homeCount" },
];

export function CountsTable({ counts }) {
  const { t, num } = useText();
  return (
    <table className="w-full text-base">
      <tbody className="divide-y">
        {COUNT_ROWS.map(({ id, icon: Icon, label }) => (
          <tr key={id}>
            <th scope="row" className="py-2 text-left leading-relaxed font-normal"><Icon aria-hidden="true" className="mr-2 inline size-5 text-info" />{t(label)}</th>
            <td data-testid={id} className="py-2 text-right font-semibold">{num(counts[id])}</td>
          </tr>
        ))}
        <tr>
          <th scope="row" className="py-2 text-left leading-relaxed">{t("totalCount")}</th>
          <td data-testid="total" className="py-2 text-right font-bold">{num(counts.total)}</td>
        </tr>
      </tbody>
    </table>
  );
}

function Rename({ enrollmentId, name, reload }) {
  const { t } = useText();
  const action = useAction();
  return (
    <details>
      <summary className="min-h-11 cursor-pointer content-center">{t("correctName")}</summary>
      <Form action={action} submitLabel={t("save")} onSubmit={async (v) => { await api.patch(`/enrollments/${enrollmentId}/participant`, v); reload(); }}>
        <Field label={t("name")} name="displayName" defaultValue={name} maxLength={100} required />
      </Form>
    </details>
  );
}

/** Everything about one person's campaign, for themselves or their mentor. */
export function Progress({ enrollmentId, today, role }) {
  const { t } = useText();
  const [version, setVersion] = useState(0);
  const progress = useLoad(`progress|${enrollmentId}`, () => loadProgress(enrollmentId));
  // Keep showing the last numbers while new ones load, so the page does not jump.
  const [seen, setSeen] = useState(null);
  if (progress.data && progress.data !== seen) setSeen(progress.data);
  const data = progress.data ?? seen;
  if (!data) return <Loaded from={progress}>{() => null}</Loaded>;

  const { cycle, streak, counts, person } = data;
  const saved = () => { setVersion(version + 1); progress.reload(); };
  return (
    <div className="grid gap-4">
      {role === "MENTOR" && <Rename key={person.displayName} enrollmentId={enrollmentId} name={person.displayName} reload={progress.reload} />}
      <CampaignRing cycle={cycle} today={today} />
      <StreakCard streak={streak} />
      <Panel title={t("mosqueVsHome")}><CountsTable counts={counts} /></Panel>
      <Panel title={t("dayRecord")}><CampaignDay enrollmentId={enrollmentId} today={today} cycle={cycle} onSaved={saved} /></Panel>
      <Panel title={t("qazaTitle")}><QazaList key={version} enrollmentId={enrollmentId} today={today} role={role} onSaved={progress.reload} /></Panel>
    </div>
  );
}
