"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import { WithCycle } from "@/components/mentor/mentor-shell";
import { PageHeader } from "@/components/mentor/page-header";
import { useRoster } from "@/components/mentor/participant-list";
import { isWaiting, reviewStatus, StatusAvatar } from "@/components/mentor/review-status";
import { Empty, Field, Loaded, Segmented } from "@/components/parts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useText } from "@/lib/hooks";
import { verifyPath } from "@/lib/mentor-routes";
import { cn } from "@/lib/utils";

const SHOWN_AT_ONCE = 20;
const FILTERS = {
  pending: isWaiting,
  done: (e) => reviewStatus(e.review).kind === "DONE",
};
const FILTER_LABELS = { pending: "filterPending", done: "filterDone" };

/** Whoever has waited longest comes first; ties keep the roster's order. */
const byOldest = (a, b) => (a.review.oldestPendingDate ?? "9").localeCompare(b.review.oldestPendingDate ?? "9");
const simple = (text) => text.normalize("NFC").trim().toLowerCase();

/** Everyone the Verify page can show: not deleted, filtered, searched and sorted. */
function pick(list, filter, query) {
  return list
    .filter((e) => e.participant && !e.participant.archived && FILTERS[filter](e) && simple(e.participant.displayName ?? "").includes(simple(query)))
    .toSorted(byOldest);
}

function Chips({ review }) {
  const { t } = useText();
  return (
    <span className="flex flex-wrap gap-1.5">
      {review.hasLate && <Badge variant="outline" className="border-late text-late">{t("chipLate")}</Badge>}
      {review.hasQaza && <Badge variant="outline">{t("chipQaza")}</Badge>}
    </span>
  );
}

function VerifyCard({ entry }) {
  const { t, day } = useText();
  const { participant: p, username, review } = entry;
  const { kind, count } = reviewStatus(review);
  return (
    <li>
      <Link href={verifyPath(entry._id)}
        className="group flex items-center gap-3 rounded-xl border bg-card p-4 hover:border-info focus-visible:outline-2">
        <StatusAvatar name={p.displayName} review={review} />
        <span className="grid min-w-0 flex-1 gap-1 leading-relaxed">
          <span className="font-semibold break-words">{p.displayName}</span>
          {username && <span className="font-mono text-sm break-all text-muted-foreground">@{username}</span>}
          <span className={cn("text-sm font-medium", kind === "PENDING" ? "text-late" : "text-success")}>
            {kind === "PENDING" ? t("reviewPending", { n: count }) : t("reviewAllDone")}
          </span>
          {review.oldestPendingDate && <span className="text-sm text-muted-foreground">{t("oldestPending", { date: day(review.oldestPendingDate) })}</span>}
          <Chips review={review} />
        </span>
        <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted-foreground group-hover:text-info" />
      </Link>
    </li>
  );
}

function Queue({ list }) {
  const { t, num } = useText();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("pending");
  const [shown, setShown] = useState(SHOWN_AT_ONCE);
  const found = pick(list, filter, query);
  const options = Object.keys(FILTERS).map((value) => ({ value, label: `${t(FILTER_LABELS[value])} (${num(pick(list, value, "").length)})` }));
  const isAllDone = filter === "pending" && !query && found.length === 0;
  return (
    <section aria-label={t("toReview")} className="grid gap-3">
      <Field label={t("searchName")} icon={Search} type="search" value={query} autoComplete="off" onChange={(e) => setQuery(e.target.value)} />
      <Segmented label={t("filter")} options={options} value={filter} onChange={setFilter} />
      {found.length === 0 ? <Empty>{t(isAllDone ? "reviewAllDone" : "notFound")}</Empty> : (
        <ul className="grid gap-2 md:grid-cols-2">{found.slice(0, shown).map((e) => <VerifyCard key={e._id} entry={e} />)}</ul>
      )}
      {found.length > shown && <Button variant="outline" onClick={() => setShown(shown + SHOWN_AT_ONCE)}>{t("showMore")}</Button>}
    </section>
  );
}

/** One card for each participant with something waiting, oldest first. */
export function ReviewPage() {
  const { t } = useText();
  const roster = useRoster();
  return (
    <>
      <PageHeader title={t("toReview")} help={t("verifyHelp")} />
      <WithCycle>{() => <Loaded from={roster}>{({ list }) => <Queue list={list} />}</Loaded>}</WithCycle>
    </>
  );
}
