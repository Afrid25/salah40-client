"use client";

import { useState } from "react";
import Link from "next/link";
import { Ellipsis } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const isOpen = (tab, view) => tab.id === (view?.parent ?? view?.id);

const tabClass = (open) => cn(
  "flex min-h-15 w-full flex-col items-center justify-center gap-0.5 rounded-lg px-px text-xs leading-relaxed font-medium focus-visible:outline-2 focus-visible:-outline-offset-2",
  "topnav:min-h-11 topnav:flex-row topnav:gap-2 topnav:px-3 topnav:text-sm topnav:hover:bg-muted",
  open ? "text-active" : "text-muted-foreground hover:text-foreground",
);

/** A route opens with Next's link; a view after # needs a plain one, which announces the change. */
function TabLink({ tab: { id, href, icon: Icon, label, badge, isBadgeCapped }, open }) {
  const { t, num } = useText();
  const Anchor = href ? Link : "a";
  return (
    <Anchor href={href ?? `#${id}`} aria-current={open ? "page" : undefined} className={tabClass(open)}>
      <span className="relative">
        <Icon aria-hidden="true" className="size-6 shrink-0 topnav:size-4" strokeWidth={open ? 2.4 : 2} />
        {badge > 0 && (
          <span aria-hidden="true" className="absolute -top-1.5 left-3.5 min-w-5 rounded-full bg-primary px-1 text-center text-[0.6875rem] leading-5 font-semibold text-primary-foreground topnav:-top-2 topnav:left-2.5">
            {num(badge)}{isBadgeCapped && "+"}
          </span>
        )}
      </span>
      <span className="max-w-full truncate">{t(label)}</span>
      {badge > 0 && <span className="sr-only">, {t("toReviewCount", { n: badge })}</span>}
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

function SideLink({ tab: { id, icon: Icon, label }, open, onClick }) {
  const { t } = useText();
  return (
    <a href={`#${id}`} aria-current={open ? "page" : undefined} onClick={onClick}
      className={cn(
        "flex min-h-11 items-center gap-3 rounded-lg px-3 leading-relaxed font-medium focus-visible:outline-2",
        open ? "bg-secondary text-active" : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}>
      <Icon aria-hidden="true" className="size-5 shrink-0" />{t(label)}
    </a>
  );
}

function MoreSheet({ views, view }) {
  const { t } = useText();
  const [isShown, setShown] = useState(false);
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setShown(true)} className={tabClass(view?.isMore)}>
        <Ellipsis aria-hidden="true" className="size-6" />{t("more")}
      </button>
      <Sheet open={isShown} onOpenChange={setShown}>
        <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-2xl pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <SheetHeader>
            <SheetTitle className="leading-relaxed">{t("more")}</SheetTitle>
            <SheetDescription className="sr-only">{t("mainMenu")}</SheetDescription>
          </SheetHeader>
          <div className="grid gap-1 px-4">
            {views.map((v) => <SideLink key={v.id} tab={v} open={v.id === view?.id} onClick={() => setShown(false)} />)}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

/** The Admin: everything in a sidebar on wide screens, four tabs and "More" on a phone. */
export function AdminNav({ views, view }) {
  const { t } = useText();
  return (
    <>
      <nav aria-label={t("mainMenu")} className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-60 shrink-0 content-start gap-1 overflow-y-auto border-r bg-card p-3 topnav:grid">
        {views.map((v) => <SideLink key={v.id} tab={v} open={v.id === view?.id} />)}
      </nav>
      <nav aria-label={t("mainMenu")} className={cn(BAR, "topnav:hidden")}>
        <ul className={BAR_LIST}>
          {views.filter((v) => !v.isMore).map((tab) => <li key={tab.id} className={BAR_ITEM}><TabLink tab={tab} open={isOpen(tab, view)} /></li>)}
          <li className={BAR_ITEM}><MoreSheet views={views.filter((v) => v.isMore)} view={view} /></li>
        </ul>
      </nav>
    </>
  );
}
