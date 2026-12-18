"use client";

import Link from "next/link";
import { RowActions } from "@/components/mentor/quick-attendance";
import { StatusAvatar } from "@/components/mentor/review-status";
import { DayDots } from "@/components/prayer-states";
import { Badge } from "@/components/ui/badge";
import { useText } from "@/lib/hooks";
import { participantPath } from "@/lib/mentor-routes";
import { cn } from "@/lib/utils";

// One grid for the header and every row, so wide screens read it as a table.
export const ROW_GRID = "md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto] md:items-center md:gap-4";
const ROW = "grid gap-3 rounded-xl border bg-card p-4 md:flex md:items-center md:rounded-none md:border-0 md:bg-transparent md:px-3 md:py-3";

function LoginBadge({ username }) {
  const { t } = useText();
  if (username === null) return <Badge variant="outline" className="border-late text-late">{t("filterNoLogin")}</Badge>;
  return <span className="font-mono text-sm break-all text-muted-foreground">@{username}</span>;
}

function Badges({ entry }) {
  const { t } = useText();
  const { participant: p, eligible, username } = entry;
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {p.archived && <Badge variant="destructive">{t("removed")}</Badge>}
      {!p.archived && <Badge variant="secondary" className={cn("h-auto max-w-full shrink whitespace-normal", !eligible && "text-destructive")}>{t(eligible ? "eligibility" : "notEligible")}</Badge>}
    </span>
  );
}

/** What a row says, in the same cells on a phone card and a wide-screen line. */
function RowBody({ entry }) {
  const { t } = useText();
  const { participant: p, username, day, review, addedBy } = entry;
  return (
    <>
      <StatusAvatar name={p.displayName} review={review} />
      <span className={cn("grid min-w-0 flex-1 gap-1.5 leading-relaxed", ROW_GRID)}>
        <span className="grid min-w-0 gap-1">
          <span className="font-semibold break-words">{p.displayName}</span>
          <Badges entry={entry} />
          {addedBy && <span className="text-sm text-muted-foreground">{t("addedBy", { name: addedBy })}</span>}
        </span>
        <span className="min-w-0"><LoginBadge username={username} /></span>
        <DayDots day={day} />
      </span>
    </>
  );
}

/** One participant: the name and today's dots open them; beside it, the quick button and a Details link. A deleted one has neither. */
export function ParticipantRow({ entry, quick }) {
  const isOpenable = !entry.participant.archived;
  return (
    <li data-id={entry._id} className={cn(ROW, !isOpenable && "opacity-60")}>
      {isOpenable ? (
        <Link href={participantPath(entry._id)} className="flex min-w-0 flex-1 items-center gap-3 rounded-lg focus-visible:outline-2"><RowBody entry={entry} /></Link>
      ) : <div className="flex min-w-0 flex-1 items-center gap-3"><RowBody entry={entry} /></div>}
      {isOpenable && <RowActions entry={entry} {...quick} />}
    </li>
  );
}
