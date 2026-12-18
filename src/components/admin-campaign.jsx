"use client";

import { useState } from "react";
import { ConfirmDialog, Empty, ErrorNote, Field, Form, Loaded, Panel } from "@/components/parts";
import { NoCampaignYet } from "@/components/no-campaign";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useAction, useLoad, useText } from "@/lib/hooks";

const AWARD_RANKS = [1, 2, 3];
const SCORES = [["onTimeMosque", "onTimeMosqueCount"], ["fiveDays", "fiveMosqueDays"], ["fajrIsha", "fajrIshaMosqueCount"]];

// --- Campaign: the series and its cycles

function CycleLine({ cycle }) {
  const { t, day } = useText();
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 py-3 leading-relaxed">
      <div>
        <p className="font-semibold">{t("cycle", { n: cycle.number })}</p>
        <p className="text-sm text-muted-foreground">{day(cycle.startDate)} – {day(cycle.endDate)}</p>
      </div>
      <Badge variant="secondary">{t(cycle.state)}</Badge>
    </li>
  );
}

function SeriesPanel({ series, hasEnded, today, post, action }) {
  const { t } = useText();
  return (
    <Panel title={series.name}>
      {series.pauseNext ? (
        <>
          <p className="leading-relaxed">{t("pausedNote")}</p>
          <Form action={action} submitLabel={t("resume")} onSubmit={(v) => post("/admin/series/resume")(hasEnded ? v : {})}>
            {hasEnded && <Field label={t("startDate")} name="startDate" type="date" min={today} required />}
          </Form>
        </>
      ) : (
        <>
          <Button variant="outline" disabled={action.busy} onClick={() => action.run(post("/admin/series/pause"))}>{t("pauseNext")}</Button>
          <ErrorNote error={action.error} />
        </>
      )}
    </Panel>
  );
}

export function Campaign({ cycles }) {
  const { t } = useText();
  const action = useAction();
  const { series, cycles: list, today } = cycles.data;
  const post = (path) => async (values = {}) => { await api.post(path, values); cycles.reload(); };
  if (!series) {
    return (
      <Panel title={t("startSeries")}>
        <Form action={action} submitLabel={t("startSeries")} onSubmit={post("/admin/series")}>
          <Field label={t("name")} name="name" defaultValue="রিজাজুল ফজর" required />
          <Field label={t("startDate")} name="startDate" type="date" min={today} required />
        </Form>
      </Panel>
    );
  }
  return (
    <>
      <SeriesPanel series={series} hasEnded={list[0]?.endDate < today} today={today} post={post} action={action} />
      <Panel title={t("cycles")}><ul className="divide-y">{list.map((c) => <CycleLine key={c._id} cycle={c} />)}</ul></Panel>
    </>
  );
}

// --- Results: ranking, awards, finalizing and downloads

function RankingTable({ rows }) {
  const { t, num } = useText();
  const columns = ["rank", "name", ...SCORES.map(([label]) => label), "award"];
  return (
    <div className="hidden overflow-x-auto md:block" tabIndex={0} role="region" aria-label={t("ranking")}>
      <table className="w-full text-left text-sm">
        <thead className="border-b"><tr>{columns.map((c) => <th key={c} scope="col" className="p-2 leading-relaxed font-medium">{t(c)}</th>)}</tr></thead>
        <tbody className="divide-y">
          {rows.map((r) => (
            <tr key={r.enrollmentId}>
              <td className="p-2 font-bold">{num(r.rank)}</td>
              <td className="p-2 leading-relaxed">{r.displayName}</td>
              {SCORES.map(([label, key]) => <td key={label} className="p-2">{num(r[key])}</td>)}
              <td className="p-2 leading-relaxed">{r.award}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RankingCards({ rows }) {
  const { t, num } = useText();
  return (
    <ul className="grid gap-2 md:hidden">
      {rows.map((r) => (
        <li key={r.enrollmentId} className="grid gap-2 rounded-xl border p-3 leading-relaxed">
          <p className="flex items-center gap-2 font-semibold"><Badge className="bg-accent text-accent-foreground">{num(r.rank)}</Badge>{r.displayName}</p>
          <dl className="grid grid-cols-3 gap-2 text-center text-caption">
            {SCORES.map(([label, key]) => (
              <div key={label} className="flex flex-col-reverse justify-end">
                <dt className="leading-relaxed text-muted-foreground">{t(label)}</dt><dd className="text-lg font-bold">{num(r[key])}</dd>
              </div>
            ))}
          </dl>
          {r.award && <p className="text-sm">{t("award")}: {r.award}</p>}
        </li>
      ))}
    </ul>
  );
}

function AdminRanking({ cycle }) {
  const { t } = useText();
  const list = useLoad(`ranking|${cycle._id}`, () => api.get(`/admin/cycles/${cycle._id}/ranking`));
  return (
    <>
      <p className="text-sm leading-relaxed text-muted-foreground">{t("rankingNote")}</p>
      <Loaded from={list} empty={t("noParticipants")}>{(rows) => <><RankingTable rows={rows} /><RankingCards rows={rows} /></>}</Loaded>
    </>
  );
}

function Awards({ cycle, reload }) {
  const { t } = useText();
  const action = useAction();
  const title = (rank) => cycle.awards.find((a) => a.rank === rank)?.title ?? "";
  async function save(values) {
    const awards = AWARD_RANKS.map((rank) => ({ rank, title: values[`a${rank}`].trim() })).filter((a) => a.title);
    await api.put(`/admin/cycles/${cycle._id}/awards`, { awards });
    reload();
  }
  return (
    <Form action={action} submitLabel={t("save")} onSubmit={save}>
      <p className="text-sm leading-relaxed text-muted-foreground">{t("awardsHelp")}</p>
      {AWARD_RANKS.map((rank) => <Field key={rank} label={t("awardFor", { n: rank })} name={`a${rank}`} defaultValue={title(rank)} maxLength={100} />)}
    </Form>
  );
}

function Finalize({ cycle, reload }) {
  const { t } = useText();
  const action = useAction();
  const [asking, setAsking] = useState(false);
  const run = () => action.run(async () => { await api.post(`/admin/cycles/${cycle._id}/finalize`); reload(); });
  return (
    <>
      <Button variant="outline" onClick={() => setAsking(true)}>{t("finalize")}</Button>
      {asking && <ConfirmDialog title={t("finalize")} help={t("finalizeWarn")} confirmLabel={t("finalize")} work={{ ...action, run }} close={() => setAsking(false)} />}
    </>
  );
}

function CycleResults({ cycle, reload }) {
  const { t, day } = useText();
  const csv = `/api/admin/cycles/${cycle._id}/results.csv`;
  return (
    <Panel title={t("cycle", { n: cycle.number })} action={<Badge variant="secondary">{t(cycle.state)}</Badge>}>
      <p className="text-sm leading-relaxed text-muted-foreground">{day(cycle.startDate)} – {day(cycle.endDate)}</p>
      {cycle.state !== "SCHEDULED" && <AdminRanking cycle={cycle} />}
      {cycle.state !== "FINALIZED" && <Awards cycle={cycle} reload={reload} />}
      {cycle.state === "ENDED" && <Finalize cycle={cycle} reload={reload} />}
      {cycle.state === "FINALIZED" && (
        <>
          <a className={buttonVariants({ variant: "outline" })} href={csv} download>{t("download")}</a>
          <a className={buttonVariants({ variant: "outline" })} href={`${csv}?names=true`} download>{t("downloadNames")}</a>
        </>
      )}
    </Panel>
  );
}

export function Results({ cycles }) {
  const { t } = useText();
  const list = cycles.data.cycles;
  if (list.length === 0) return <NoCampaignYet />;
  return list.map((c) => <CycleResults key={c._id} cycle={c} reload={cycles.reload} />);
}
