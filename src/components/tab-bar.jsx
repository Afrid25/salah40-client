"use client";

import Link from "next/link";
import { useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

export const FOCUS = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white";
export const OPEN = "bg-white text-glass-ink";
export const IDLE = "text-glass-muted hover:text-white";

/** One pill for every role: the open tab is a white pill, the rest are muted glass text. 56px tall on the bar, 44px in the header. */
export const tabClass = (open, isInline = false) => cn(
  "flex w-full items-center justify-center rounded-control leading-relaxed font-medium transition-colors duration-200 motion-reduce:transition-none",
  isInline ? "min-h-11 flex-row gap-1.5 px-2 text-sm lg:gap-2 lg:px-3" : "min-h-14 flex-col gap-0.5 px-0 text-caption",
  FOCUS, open ? OPEN : cn(IDLE, isInline && "hover:bg-white/10"),
);

/**
 * The phone's tab bar: floating dark glass, safe-area aware, clear of the toasts through --bar-h (see globals.css).
 * Fixed itself, so it must never sit inside the header or any element with a filter or transform.
 */
export function FloatingTabBar({ children }) {
  const { t } = useText();
  return (
    <nav aria-label={t("mainMenu")} className="glass fixed inset-x-2 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 topnav:hidden">
      <ul className="mx-auto flex max-w-2xl px-0.5 py-1">{children}</ul>
    </nav>
  );
}

/** A longer label gets more room. */
export function BarItem({ children, className }) {
  return <li className={cn("min-w-11 flex-auto", className)}>{children}</li>;
}

/** A route opens with Next's link; a view after # needs a plain one, which announces the change. */
export function TabLink({ tab: { id, href, icon: Icon, label, badge }, open, isInline = false }) {
  const { t, num } = useText();
  const Anchor = href ? Link : "a";
  return (
    <Anchor href={href ?? `#${id}`} aria-current={open ? "page" : undefined} className={tabClass(open, isInline)}>
      <span className="relative">
        <Icon aria-hidden="true" className={isInline ? "size-4 shrink-0" : "size-6 shrink-0"} strokeWidth={open ? 2.4 : 2} />
        {badge > 0 && (
          <span aria-hidden="true" className={cn("absolute min-w-5 rounded-full bg-brand-orange px-1 text-center text-caption leading-5 font-bold text-glass-ink", isInline ? "-top-2 left-2.5" : "-top-1.5 left-3.5")}>{num(badge)}</span>
        )}
      </span>
      <span className="max-w-full truncate">{t(label)}</span>
      {badge > 0 && <span className="sr-only">, {t("peopleToReview", { n: badge })}</span>}
    </Anchor>
  );
}
