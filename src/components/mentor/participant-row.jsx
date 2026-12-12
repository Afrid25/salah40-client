"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { DayDots } from "@/components/prayer-states";
import { initials } from "@/components/profile";
import { Badge } from "@/components/ui/badge";
import { useText } from "@/lib/hooks";
import { participantPath } from "@/lib/mentor-routes";
import { cn } from "@/lib/utils";

// One grid for the header and every row, so wide screens read it as a table.
export const ROW_GRID = "md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto] md:items-center md:gap-4";
const ROW = "flex items-center gap-3 rounded-xl border bg-card p-4 md:rounded-none md:border-0 md:bg-transparent md:px-3 md:py-3";

function Avatar({ name }) {
  return <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary font-bold text-info">{initials(name)}</span>;
}

function LoginBadge({ username }) {
  const { t } = useText();
  if (username === undefined) return null; // moved on to another mentor since
  if (username === null) return <Badge variant="outline" className="border-late text-late">{t("filterNoLogin")}</Badge>;
  return <span className="font-mono text-sm break-all text-muted-foreground">@{username}</span>;
}

function Badges({ entry }) {
  const { t } = useText();
  const { participant: p, eligible, username } = entry;
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {p.archived && <Badge variant="destructive">{t("removed")}</Badge>}
      {!p.archived && <Badge variant="secondary" className={cn(!eligible && "text-destructive")}>{t(eligible ? "eligibility" : "notEligible")}</Badge>}
      {username && p.consentStatus !== "GRANTED" && <Badge variant="secondary">{t("consentNeeded")}</Badge>}
    </span>
  );
}

/** What a row says, in the same cells on a phone card and a wide-screen line. */
function RowBody({ entry }) {
  const { participant: p, username, day } = entry;
  return (
    <>
      <Avatar name={p.displayName} />
      <span className={cn("grid min-w-0 flex-1 gap-1.5 leading-relaxed", ROW_GRID)}>
        <span className="grid min-w-0 gap-1">
          <span className="font-semibold break-words">{p.displayName}</span>
          <Badges entry={entry} />
        </span>
        <span className="min-w-0"><LoginBadge username={username} /></span>
        <DayDots day={day} />
      </span>
    </>
  );
}

/** A whole card that opens the participant. A deleted one is shown but cannot be opened. */
export function ParticipantRow({ entry }) {
  const isOpenable = !entry.participant.archived;
  return (
    <li>
      {isOpenable ? (
        <Link href={participantPath(entry._id)} className={cn(ROW, "group hover:border-info focus-visible:outline-2 md:hover:bg-muted")}>
          <RowBody entry={entry} />
          <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted-foreground group-hover:text-info" />
        </Link>
      ) : <div className={cn(ROW, "opacity-60")}><RowBody entry={entry} /></div>}
    </li>
  );
}
