"use client";

import { Trophy } from "lucide-react";
import { loadProgress } from "@/components/progress";
import { Loaded, Panel } from "@/components/parts";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { useLoad, useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const MEDALS = {
  1: { block: "h-28", color: "bg-[#ffb547]" },
  2: { block: "h-20", color: "bg-[#c9d1de]" },
  3: { block: "h-14", color: "bg-[#d9965b]" },
};
const PODIUM_ORDER = [2, 1, 3];
const NAMES_PER_BLOCK = 2;
const METRICS = [["onTimeMosque", "onTimeMosqueCount"], ["fiveDays", "fiveMosqueDays"], ["fajrIsha", "fajrIshaMosqueCount"]];

/** The server refuses a ranking in which nobody of one's own takes part. */
async function loadTop(cycleId) {
  const own = await api.get(`/enrollments?cycleId=${cycleId}&limit=1`);
  return own.length > 0 ? api.get(`/cycles/${cycleId}/top`) : [];
}

function Block({ rank, people }) {
  const { num } = useText();
  const { block, color } = MEDALS[rank];
  const extra = people.length - NAMES_PER_BLOCK;
  return (
    <div className="grid max-w-28 min-w-0 flex-1 gap-2">
      <div className="text-center text-sm leading-relaxed font-medium">
        {people.slice(0, NAMES_PER_BLOCK).map((p, i) => <p key={i} className="truncate">{p.label}</p>)}
        {extra > 0 && <p>+{num(extra)}</p>}
      </div>
      <div className={cn("grid content-start justify-items-center gap-1 rounded-t-xl pt-2 text-[#1f1300]", block, color)}>
        {rank === 1 && <Trophy className="size-5" />}
        <span className="text-2xl font-bold">{num(rank)}</span>
      </div>
    </div>
  );
}

/** A picture of the list below it, so it is hidden from screen readers. */
function Podium({ list }) {
  const columns = PODIUM_ORDER.map((rank) => ({ rank, people: list.filter((p) => p.rank === rank) }));
  return (
    <div aria-hidden="true" className="mx-auto flex w-full max-w-sm items-end justify-center gap-2 border-b">
      {columns.map((column) => column.people.length > 0 && <Block key={column.rank} {...column} />)}
    </div>
  );
}

function RankList({ list }) {
  const { t, num } = useText();
  return (
    <ul className="divide-y">
      {list.map((p, i) => (
        <li key={i} className="flex min-h-11 items-center gap-3 py-2">
          <Badge className={cn("size-8 rounded-full text-sm text-[#1f1300]", MEDALS[p.rank].color)}>{num(p.rank)}</Badge>
          <span className={cn("leading-relaxed", p.mine && "font-bold")}>{p.label}{p.mine && ` (${t("you")})`}</span>
        </li>
      ))}
    </ul>
  );
}

/** People sharing a rank all appear. The server sends nicknames or codes only, and never a score. */
export function Ranking({ cycle }) {
  const { t } = useText();
  const top = useLoad(`top|${cycle._id}`, () => loadTop(cycle._id));
  return (
    <Panel title={`${t("topThree")} · ${t("cycle", { n: cycle.number })}`}>
      <Loaded from={top} empty={t("noRanking")}>{(list) => <><Podium list={list} /><RankList list={list} /></>}</Loaded>
      <p className="text-center text-sm leading-relaxed text-muted-foreground">{t("rankingAuto")}</p>
    </Panel>
  );
}

/** A participant's own three figures, in the order that decides their rank. */
export function MyScore({ enrollmentId }) {
  const { t, num } = useText();
  const progress = useLoad(`score|${enrollmentId}`, () => loadProgress(enrollmentId));
  return (
    <Panel title={t("myScore")}>
      <Loaded from={progress}>{({ metrics }) => (
        <dl className="grid grid-cols-3 gap-2 text-center">
          {METRICS.map(([label, key]) => (
            <div key={key} className="flex flex-col-reverse justify-end">
              <dt className="text-sm leading-relaxed text-muted-foreground">{t(label)}</dt>
              <dd className="text-2xl leading-normal font-bold text-info">{num(metrics[key])}</dd>
            </div>
          ))}
        </dl>
      )}</Loaded>
    </Panel>
  );
}
