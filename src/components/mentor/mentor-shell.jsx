"use client";

import { createContext, use, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useMe } from "@/components/auth";
import { Empty, Loaded, Loading } from "@/components/parts";
import { currentCycle } from "@/components/progress";
import { Shell } from "@/components/shell";
import { api } from "@/lib/api";
import { useLoad, useText } from "@/lib/hooks";
import { MENTOR_TABS, tabFor } from "@/lib/mentor-routes";

const MentorContext = createContext(null);

/** The signed-in mentor and the campaign's cycles, shared by every page. */
export const useMentor = () => use(MentorContext);

/** How many participants have anything waiting for review in a cycle: the Verify tab's number. */
const loadWaiting = async (cycleId) => (cycleId ? (await api.page(`/roster?cycleId=${cycleId}&limit=1`)).meta.waiting : 0);

/** Loads only for a mentor, so nobody else's visit asks the server for what it would refuse. */
function useMentorLoad(name, isMentor, load) {
  return useLoad(`${name}|${isMentor}`, () => (isMentor ? load() : Promise.resolve(null)));
}

/** Anyone who is not a mentor goes to their own home. The server checks every call regardless. */
function useGuard(me) {
  const router = useRouter();
  const isElsewhere = !me.loading && !me.error && me.data?.role !== "MENTOR";
  useEffect(() => {
    if (isElsewhere) router.replace("/");
  }, [isElsewhere, router]);
  return isElsewhere;
}

const withBadge = (waiting) => MENTOR_TABS.map((tab) => (tab.id === "verify" ? { ...tab, badge: waiting.data ?? 0 } : tab));

/**
 * Always renders the page below it, so Next can prerender and check every segment for instant
 * navigation. Who may see a page is decided inside it, by MentorOnly.
 */
export function MentorShell({ children }) {
  const me = useMe();
  const path = usePathname();
  const isElsewhere = useGuard(me);
  const isMentor = me.data?.role === "MENTOR";
  const cycles = useMentorLoad("cycles", isMentor, () => api.get("/cycles"));
  const cycleId = cycles.data && currentCycle(cycles.data.cycles)?._id;
  const waiting = useMentorLoad(`waiting|${path}|${cycleId}`, isMentor, () => loadWaiting(cycleId)); // fresh on every page
  const context = { me, isMentor, isElsewhere, user: isMentor ? me.data : null, cycles, waiting };
  const shell = isMentor ? { user: me.data, views: withBadge(waiting), view: tabFor(path), hasOwnHeading: true } : {};
  return (
    <Shell {...shell}>
      <MentorContext value={context}>{children}</MentorContext>
    </Shell>
  );
}

/** A mentor page's content, once the visitor is known to be a mentor. Anyone else waits for the redirect. */
export function MentorOnly({ children }) {
  const { me, isMentor, isElsewhere } = useMentor();
  if (isMentor) return children;
  return isElsewhere ? <Loading /> : <Loaded from={me}>{() => <Loading />}</Loaded>;
}

/** The cycle a mentor works in now: the one running, else the last, else the next. */
export function WithCycle({ children }) {
  const { t } = useText();
  const { cycles } = useMentor();
  return (
    <Loaded from={cycles}>{({ today, cycles: list }) => {
      const cycle = currentCycle(list);
      return cycle ? children({ today, cycle }) : <Empty title={t("noCampaignMentor")}>{t("noCampaignMentorHelp")}</Empty>;
    }}</Loaded>
  );
}
