"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AdminHome } from "@/components/admin";
import { MeGate, useMe } from "@/components/auth";
import { ParticipantHome } from "@/components/participant";
import { Loading } from "@/components/parts";
import { PublicHome } from "@/components/public-hero";
import { Shell } from "@/components/shell";
import { mentorLanding } from "@/lib/mentor-routes";
import { useViews } from "@/lib/views";

const HOMES = { ADMIN: AdminHome, PARTICIPANT: ParticipantHome };

/** Mentors have pages of their own. Old links such as /#verify still find the right one. */
function useMentorRedirect(user) {
  const router = useRouter();
  const isMentor = user?.role === "MENTOR";
  useEffect(() => {
    if (isMentor) router.replace(mentorLanding(window.location.hash));
  }, [isMentor, router]);
  return isMentor;
}

export default function Home() {
  const me = useMe();
  const isMentor = useMentorRedirect(me.data);
  const { views, view } = useViews(me.data);
  // Known to be signed out, so people who are signed in never see the hero flash by.
  const isVisitor = !me.loading && !me.error && !me.data;
  const gate = (
    <MeGate me={me}>{(user) => {
      const RoleHome = HOMES[user.role];
      return RoleHome ? <RoleHome user={user} view={view?.id} /> : <Loading />;
    }}</MeGate>
  );

  if (isMentor) return <Shell><Loading /></Shell>;
  return (
    <Shell user={me.data} isPublic={isVisitor} views={views} view={view}>
      {isVisitor ? <PublicHome>{gate}</PublicHome> : gate}
    </Shell>
  );
}
