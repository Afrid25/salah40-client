"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Ellipsis, LogOut, X } from "lucide-react";
import { LogoMark } from "@/components/brand";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { BarItem, FloatingTabBar, FOCUS, OPEN, TabLink, tabClass } from "@/components/tab-bar";
import { signOut } from "@/lib/api";
import { useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const SWIPE_PX = 60;

const isOpen = (tab, view) => tab.id === (view?.parent ?? view?.id);

function DrawerLink({ tab: { id, href, icon: Icon, label }, open, onClick }) {
  const { t } = useText();
  const Anchor = href ? Link : "a";
  return (
    <Anchor href={href ?? `#${id}`} aria-current={open ? "page" : undefined} onClick={onClick}
      className={cn("flex min-h-12 items-center gap-3 rounded-xl px-3 leading-relaxed font-medium transition-colors duration-200 motion-reduce:transition-none", FOCUS, open ? OPEN : "text-glass-muted hover:bg-white/10 hover:text-white")}>
      <Icon aria-hidden="true" className="size-5 shrink-0" />{t(label)}
    </Anchor>
  );
}

/** Right-hand drawer. Escape, the backdrop and a swipe towards the edge close it; Base UI keeps focus inside. */
export function MoreDrawer({ views, view, isActive }) {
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
      <button type="button" aria-haspopup="dialog" onClick={() => setShown(true)} className={tabClass(isActive)}>
        <Ellipsis aria-hidden="true" className="size-6" />{t("more")}
      </button>
      <Sheet open={isShown} onOpenChange={setShown}>
        <SheetContent side="right" showCloseButton={false} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
          className="glass-strong data-[side=right]:w-[85vw] data-[side=right]:max-w-[360px] data-[side=right]:sm:max-w-[360px] gap-2 rounded-e-none! border-e-0 bg-transparent p-3 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-white">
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

/** The Admin's tab bar: the shared floating bar, whose last tab opens the drawer. */
export function AdminMobileNav({ views, view }) {
  return (
    <FloatingTabBar>
      {views.filter((v) => !v.isMore).map((tab) => <BarItem key={tab.id}><TabLink tab={tab} open={isOpen(tab, view)} /></BarItem>)}
      <BarItem><MoreDrawer views={views.filter((v) => v.isMore)} view={view} isActive={view?.isMore} /></BarItem>
    </FloatingTabBar>
  );
}
