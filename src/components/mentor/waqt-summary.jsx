"use client";

import { Lock } from "lucide-react";
import { PRAYERS } from "@/components/prayer-states";
import { useText } from "@/lib/hooks";
import { slotOf } from "@/lib/prayer-clock";
import { cn } from "@/lib/utils";

/** Five compact cards, one per prayer: who is verified at the mosque in congregation of everyone enrolled. */
export function WaqtSummary({ counts, total, extra, date, today, times, now, current, picked, onPick }) {
  const { t, num, clock } = useText();
  return (
    <section aria-label={t("waqtSummary")} className="grid grid-cols-5 gap-1.5">
      {PRAYERS.map((prayer) => {
        const { isLocked, startsAt } = slotOf({ prayer, date, today, times, now });
        const { mosque = 0, pending = 0 } = counts?.[prayer] ?? {};
        const isPicked = picked === prayer;
        return (
          <button
            key={prayer}
            type="button"
            data-prayer={prayer}
            disabled={isLocked}
            aria-pressed={isPicked}
            title={isPicked ? t("waqtClear") : t("waqtNotRecorded", { prayer: t(prayer) })}
            onClick={() => onPick(isPicked ? null : prayer)}
            className={cn(
              "grid min-h-16 content-center justify-items-center gap-0.5 rounded-xl border bg-card px-1 py-2 text-center text-caption leading-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60",
              current === prayer && "border-primary bg-primary/5 ring-2 ring-primary",
              isPicked && "bg-primary text-primary-foreground",
            )}
          >
            <span className="font-semibold">{t(prayer)}</span>
            {isLocked ? (
              <span className="flex items-center gap-1"><Lock aria-hidden="true" className="size-3" />{startsAt && clock(startsAt)}</span>
            ) : (
              <span className="text-sm font-semibold">{num(mosque + extra(prayer))}/{num(total)}</span>
            )}
            {!isLocked && pending > 0 && <span className="text-late">{t("waqtPending", { n: pending })}</span>}
          </button>
        );
      })}
    </section>
  );
}
