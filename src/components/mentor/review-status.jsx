"use client";

import { Check } from "lucide-react";
import { initials } from "@/components/profile";
import { useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

/**
 * Where a participant stands with review, from the roster's `review` summary:
 * PENDING (something waits, Qaza completions included), DONE (nothing waits and at least one
 * verified record), or NONE (nothing sent yet).
 */
export function reviewStatus(review) {
  const count = (review?.pendingCount ?? 0) + (review?.pendingQazaCount ?? 0);
  if (count > 0) return { kind: "PENDING", count };
  return review?.allVerified ? { kind: "DONE", count: 0 } : { kind: "NONE", count: 0 };
}

export const isWaiting = (entry) => reviewStatus(entry.review).kind === "PENDING";

// Gold, not red: red is for the main action and reads as an error. Both pairs pass AA in light and dark.
const LOOK = {
  PENDING: "bg-accent text-accent-foreground",
  DONE: "bg-success text-background",
};
const SIZES = { md: "size-11 text-base", lg: "size-14 text-lg" };

/** The number or a tick on the avatar's corner, never colour alone. */
export function ReviewStatusBadge({ review, className }) {
  const { t, num } = useText();
  const { kind, count } = reviewStatus(review);
  if (kind === "NONE") return null;
  const label = kind === "PENDING" ? t("reviewPending", { n: count }) : t("reviewAllDone");
  return (
    <span role="img" aria-label={label} title={label}
      className={cn("grid h-5.5 min-w-5.5 place-items-center rounded-full px-1 text-caption leading-none font-bold ring-2 ring-card", LOOK[kind], className)}>
      {kind === "PENDING" ? <span aria-hidden="true">{num(count)}</span> : <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />}
    </span>
  );
}

/** Initials with the review badge on the bottom-right corner. */
export function StatusAvatar({ name, review, size = "md" }) {
  return (
    <span className="relative shrink-0">
      <span aria-hidden="true" className={cn("grid place-items-center rounded-full bg-secondary font-bold text-info", SIZES[size])}>{initials(name)}</span>
      <ReviewStatusBadge review={review} className="absolute -right-1 -bottom-1" />
    </span>
  );
}
