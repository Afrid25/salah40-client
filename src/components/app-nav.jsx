"use client";

import { AdminMobileNav, MoreDrawer } from "@/components/admin-mobile-nav";
import { AdminRail } from "@/components/admin-rail";
import { BarItem, FloatingTabBar, TabLink } from "@/components/tab-bar";
import { useText } from "@/lib/hooks";

const isOpen = (tab, view) => tab.id === (view?.parent ?? view?.id);
const topLevel = (views) => views.filter((v) => !v.parent);
const BAR_TABS = 5; // a phone's bar holds this many; with more, the first four stay and the rest go to the More drawer

/** Participants and mentors on wide screens: one list that joins the header. Phones get AppTabBar instead. */
export function AppNav({ views, view }) {
  const { t } = useText();
  return (
    <nav aria-label={t("mainMenu")} className="hidden topnav:block">
      <ul className="flex gap-1">
        {topLevel(views).map((tab) => <li key={tab.id}><TabLink tab={tab} open={isOpen(tab, view)} isInline /></li>)}
      </ul>
    </nav>
  );
}

/** Participants and mentors on a phone and in the installed app: the shared floating bar, outside the header. */
export function AppTabBar({ views, view }) {
  const tabs = topLevel(views);
  const isLong = tabs.length > BAR_TABS;
  const shown = isLong ? tabs.slice(0, BAR_TABS - 1) : tabs;
  const more = isLong ? tabs.slice(BAR_TABS - 1) : [];
  return (
    <FloatingTabBar>
      {shown.map((tab) => <BarItem key={tab.id}><TabLink tab={tab} open={isOpen(tab, view)} /></BarItem>)}
      {isLong && <BarItem><MoreDrawer views={more} view={view} isActive={more.some((tab) => isOpen(tab, view))} /></BarItem>}
    </FloatingTabBar>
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
