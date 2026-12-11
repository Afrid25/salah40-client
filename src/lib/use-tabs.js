"use client";

import { useEffect, useSyncExternalStore } from "react";
import { CircleCheckBig, Clock, House, RotateCcw, Trophy, Users } from "lucide-react";

// Only screens that exist. The Admin has their own tabs; personal trackers have one page.
const TABS = {
  PARTICIPANT: [
    { id: "home", icon: House, label: "tabHome" },
    { id: "prayers", icon: Clock, label: "tabPrayers" },
    { id: "qaza", icon: RotateCcw, label: "QAZA" },
    { id: "ranking", icon: Trophy, label: "ranking" },
  ],
  MENTOR: [
    { id: "participants", icon: Users, label: "participants" },
    { id: "verify", icon: CircleCheckBig, label: "tabVerify" },
  ],
};
const NONE = [];

const readHash = () => window.location.hash.slice(1);
const subscribe = (fn) => {
  window.addEventListener("hashchange", fn);
  return () => window.removeEventListener("hashchange", fn);
};

/** The open tab is kept after the # so Back and reload work. An unknown one means the first. */
export function useTabs(user) {
  const hash = useSyncExternalStore(subscribe, readHash, () => "");
  // Someone still setting up or proving two-step sign-in has no screens yet.
  const isReady = user && user.mfa !== "SETUP" && user.mfa !== "VERIFY";
  const tabs = (isReady && TABS[user.role]) || NONE;
  const view = (tabs.find((tab) => tab.id === hash) ?? tabs[0])?.id;

  useEffect(() => {
    if (view) window.scrollTo({ top: 0, behavior: "instant" });
  }, [view]);

  return { tabs, view };
}
