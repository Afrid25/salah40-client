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

export const REQUEST_LIMIT = 50; // the queue shows this many at once; more reads as "50+"

const MentorContext = createContext(null);

/** The signed-in mentor, the campaign's cycles and their review queue's size, shared by every page. */
export const useMentor = () => use(MentorContext);

export const loadRequests = () => api.get(`/requests?limit=${REQUEST_LIMIT}`);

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

function withBadge(pending) {
  const count = pending.data?.length ?? 0;
  return MENTOR_TABS.map((tab) => (tab.id === "verify" ? { ...tab, badge: count, isBadgeCapped: count >= REQUEST_LIMIT } : tab));
}

export function MentorShell({ children }) {
  const me = useMe();
  const path = usePathname();
  const isElsewhere = useGuard(me);
  const isMentor = me.data?.role === "MENTOR";
  const cycles = useMentorLoad("cycles", isMentor, () => api.get("/cycles"));
  const pending = useMentorLoad(`pending|${path}`, isMentor, loadRequests); // fresh on every page
  if (!isMentor) {
    return <Shell>{isElsewhere ? <Loading /> : <Loaded from={me}>{() => <Loading />}</Loaded>}</Shell>;
  }
  const context = { user: me.data, cycles, pending };
  return (
    <Shell user={me.data} views={withBadge(pending)} view={tabFor(path)} hasOwnHeading>
      <MentorContext value={context}>{children}</MentorContext>
    </Shell>
  );
}

/** The cycle a mentor works in now: the one running, else the last, else the next. */
export function WithCycle({ children }) {
  const { t } = useText();
  const { cycles } = useMentor();
  return (
    <Loaded from={cycles}>{({ today, cycles: list }) => {
      const cycle = currentCycle(list);
      return cycle ? children({ today, cycle }) : <Empty>{t("noCampaign")}</Empty>;
    }}</Loaded>
  );
}
