"use client";

import { useRef, useState } from "react";
import { Ellipsis, LogOut, X } from "lucide-react";
import { LogoMark } from "@/components/brand";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { signOut } from "@/lib/api";
import { useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const FOCUS = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white";
const OPEN = "bg-white text-glass-ink";
const IDLE = "text-glass-muted hover:text-white";
const SWIPE_PX = 60;

const isOpen = (tab, view) => tab.id === (view?.parent ?? view?.id);
const tabClass = (open) => cn(
  "flex min-h-14 w-full flex-col items-center justify-center gap-0.5 rounded-xl px-px text-caption leading-relaxed font-medium transition-colors duration-200 motion-reduce:transition-none",
  FOCUS, open ? OPEN : IDLE,
);

function BarTab({ tab: { id, icon: Icon, label, badge }, open }) {
  const { t, num } = useText();
  return (
    <a href={`#${id}`} aria-current={open ? "page" : undefined} className={tabClass(open)}>
      <span className="relative">
        <Icon aria-hidden="true" className="size-6 shrink-0" strokeWidth={open ? 2.4 : 2} />
        {badge > 0 && (
          <span aria-hidden="true" className="absolute -top-1.5 left-3.5 min-w-5 rounded-full bg-brand-orange px-1 text-center text-caption leading-5 font-bold text-white">{num(badge)}</span>
        )}
      </span>
      <span className="max-w-full truncate">{t(label)}</span>
      {badge > 0 && <span className="sr-only">, {t("peopleToReview", { n: badge })}</span>}
    </a>
  );
}

function DrawerLink({ tab: { id, icon: Icon, label }, open, onClick }) {
  const { t } = useText();
  return (
    <a href={`#${id}`} aria-current={open ? "page" : undefined} onClick={onClick}
      className={cn("flex min-h-12 items-center gap-3 rounded-xl px-3 leading-relaxed font-medium transition-colors duration-200 motion-reduce:transition-none", FOCUS, open ? OPEN : "text-glass-muted hover:bg-white/10 hover:text-white")}>
      <Icon aria-hidden="true" className="size-5 shrink-0" />{t(label)}
    </a>
  );
}

/** Right-hand drawer. Escape, the backdrop and a swipe towards the edge close it; Base UI keeps focus inside. */
function MoreDrawer({ views, view }) {
  const { t } = useText();
  const [isShown, setShown] = useState(false);
  const start = useRef(null);
  const onTouchStart = (e) => { start.current = e.touches[0]; };
  const onTouchEnd = (e) => {
    const from = start.current;
    const to = e.changedTouches[0];
    start.current = null;
    if (from && to.clientX - from.clientX > SWIPE_PX && Math.abs(to.clientY - from.clientY) < SWIPE_PX / 2) setShown(false);
  };
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setShown(true)} className={tabClass(view?.isMore)}>
        <Ellipsis aria-hidden="true" className="size-6" />{t("more")}
      </button>
      <Sheet open={isShown} onOpenChange={setShown}>
        <SheetContent side="right" showCloseButton={false} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
          className="glass-strong data-[side=right]:w-[85vw] data-[side=right]:max-w-[360px] data-[side=right]:sm:max-w-[360px] gap-2 rounded-s-3xl border-e-0 bg-transparent p-3 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-white">
          <div className="flex min-h-12 items-center gap-3 px-1">
            <LogoMark className="size-9" />
            <SheetTitle className="flex-1 text-lg leading-relaxed font-bold text-white">{t("more")}</SheetTitle>
            <SheetClose aria-label={t("close")} className={cn("grid size-11 place-items-center rounded-xl text-glass-muted hover:bg-white/10 hover:text-white", FOCUS)}>
              <X aria-hidden="true" className="size-5" />
            </SheetClose>
          </div>
          <SheetDescription className="sr-only">{t("mainMenu")}</SheetDescription>
          <div className="grid min-h-0 flex-1 content-start gap-1 overflow-y-auto overscroll-contain">
            {views.map((v) => <DrawerLink key={v.id} tab={v} open={v.id === view?.id} onClick={() => setShown(false)} />)}
          </div>
          <button type="button" onClick={signOut}
            className={cn("flex min-h-12 items-center gap-3 rounded-xl border-t border-white/12 px-3 leading-relaxed font-medium text-glass-muted hover:bg-white/10 hover:text-white", FOCUS)}>
            <LogOut aria-hidden="true" className="size-5 shrink-0" />{t("signOut")}
          </button>
        </SheetContent>
      </Sheet>
    </>
  );
}

/** A floating glass bar on phones and in the installed app. Fixed itself; no ancestor may filter or transform. */
export function AdminMobileNav({ views, view }) {
  const { t } = useText();
  return (
    <nav aria-label={t("mainMenu")} className="glass fixed inset-x-2 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 rounded-2xl topnav:hidden">
      <ul className="mx-auto flex max-w-2xl gap-1 p-1">
        {views.filter((v) => !v.isMore).map((tab) => <li key={tab.id} className="min-w-11 flex-auto"><BarTab tab={tab} open={isOpen(tab, view)} /></li>)}
        <li className="min-w-11 flex-auto"><MoreDrawer views={views.filter((v) => v.isMore)} view={view} /></li>
      </ul>
    </nav>
  );
}
