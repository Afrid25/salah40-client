"use client";

import { useEffect, useSyncExternalStore } from "react";
import { ChartLine, ClipboardCheck, Flag, House, LayoutDashboard, ScrollText, SearchCheck, Settings, ShieldCheck, Trophy, UserRound, Users, CalendarRange } from "lucide-react";

const PROFILE = { id: "profile", icon: UserRound, label: "tabProfile" };
const SETTINGS = { id: "settings", icon: Settings, label: "settings" };

// `parent`: reached from inside that tab. `isMore`: in the Admin's "More" sheet on a phone.
const VIEWS = {
  PARTICIPANT: [
    { id: "home", icon: House, label: "tabHome" },
    { id: "progress", icon: ChartLine, label: "tabProgress" },
    { id: "ranking", icon: Trophy, label: "ranking" },
    PROFILE,
    { ...SETTINGS, parent: "profile" },
  ],
  MENTOR: [
    { id: "home", icon: House, label: "tabHome" },
    { id: "verify", icon: ClipboardCheck, label: "tabVerify" },
    { id: "ranking", icon: Trophy, label: "ranking" },
    PROFILE,
    { ...SETTINGS, parent: "profile" },
  ],
  ADMIN: [
    { id: "overview", icon: LayoutDashboard, label: "tabOverview" },
    { id: "mentors", icon: ShieldCheck, label: "mentors" },
    { id: "people", icon: Users, label: "participants" },
    { id: "campaign", icon: CalendarRange, label: "campaign" },
    { id: "reviews", icon: Flag, label: "reviewsTitle", isMore: true },
    { id: "spot", icon: SearchCheck, label: "spotCheck", isMore: true },
    { id: "results", icon: Trophy, label: "results", isMore: true },
    { id: "audit", icon: ScrollText, label: "auditLog", isMore: true },
    { ...SETTINGS, isMore: true },
  ],
};
const NONE = [];

const readHash = () => window.location.hash.slice(1);
const subscribe = (fn) => {
  window.addEventListener("hashchange", fn);
  return () => window.removeEventListener("hashchange", fn);
};

/** The open view is kept after the # so Back and reload work. An unknown one means the first. */
export function useViews(user) {
  const hash = useSyncExternalStore(subscribe, readHash, () => "");
  // Someone still setting up or proving two-step sign-in has no screens yet.
  const isReady = user && user.mfa !== "SETUP" && user.mfa !== "VERIFY";
  const views = (isReady && VIEWS[user.role]) || NONE;
  const view = views.find((v) => v.id === hash) ?? views[0];
  const id = view?.id;

  useEffect(() => {
    if (id) window.scrollTo({ top: 0, behavior: "instant" });
  }, [id]);

  return { views, view };
}
