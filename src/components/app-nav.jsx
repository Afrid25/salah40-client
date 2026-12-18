"use client";

import Link from "next/link";
import { AdminMobileNav } from "@/components/admin-mobile-nav";
import { AdminRail } from "@/components/admin-rail";
import { useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const isOpen = (tab, view) => tab.id === (view?.parent ?? view?.id);

const tabClass = (open) => cn(
  "flex min-h-15 w-full flex-col items-center justify-center gap-0.5 rounded-lg px-px text-caption leading-relaxed font-medium focus-visible:outline-2 focus-visible:-outline-offset-2",
  "topnav:min-h-11 topnav:flex-row topnav:gap-2 topnav:px-2 topnav:text-sm topnav:hover:bg-muted",
  open ? "text-active" : "text-muted-foreground hover:text-foreground",
);

/** A route opens with Next's link; a view after # needs a plain one, which announces the change. */
function TabLink({ tab: { id, href, icon: Icon, label, badge }, open }) {
  const { t, num } = useText();
  const Anchor = href ? Link : "a";
  return (
    <Anchor href={href ?? `#${id}`} aria-current={open ? "page" : undefined} className={tabClass(open)}>
      <span className="relative">
        <Icon aria-hidden="true" className="size-6 shrink-0 topnav:size-4" strokeWidth={open ? 2.4 : 2} />
        {badge > 0 && (
          <span aria-hidden="true" className="absolute -top-1.5 left-3.5 min-w-5 rounded-full bg-accent px-1 text-center text-caption leading-5 font-bold text-accent-foreground ring-2 ring-card topnav:-top-2 topnav:left-2.5">
            {num(badge)}
          </span>
        )}
      </span>
      <span className="max-w-full truncate">{t(label)}</span>
      {badge > 0 && <span className="sr-only">, {t("peopleToReview", { n: badge })}</span>}
    </Anchor>
  );
}

/** A bar along the bottom on phones and in the installed app. */
const BAR = "fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-[env(safe-area-inset-bottom)]";
const BAR_LIST = "mx-auto flex max-w-2xl px-1";
const BAR_ITEM = "min-w-11 flex-auto"; // a longer label gets more room

/** Participants and mentors: one list, which joins the header on wide screens. */
export function AppNav({ views, view }) {
  const { t } = useText();
  return (
    <nav aria-label={t("mainMenu")} className={cn(BAR, "topnav:static topnav:border-0 topnav:pb-0")}>
      <ul className={cn(BAR_LIST, "topnav:gap-1 topnav:px-0")}>
        {views.filter((v) => !v.parent).map((tab) => (
          <li key={tab.id} className={cn(BAR_ITEM, "topnav:flex-none")}><TabLink tab={tab} open={isOpen(tab, view)} /></li>
        ))}
      </ul>
    </nav>
  );
}

/** The Admin: a floating rail on wide screens, a glass bar and a drawer on a phone. */
export function AdminNav({ views, view, user }) {
  return (
    <>
      <AdminRail views={views} view={view} user={user} />
      <AdminMobileNav views={views} view={view} />
    </>
  );
}
