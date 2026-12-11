"use client";

import { AdminHome } from "@/components/admin";
import { MeGate, useMe } from "@/components/auth";
import { MentorHome } from "@/components/mentor";
import { ParticipantHome, TrackerHome } from "@/components/participant";
import { PublicHome } from "@/components/public-hero";
import { Shell } from "@/components/shell";
import { useViews } from "@/lib/views";

const HOMES = { ADMIN: AdminHome, MENTOR: MentorHome, PARTICIPANT: ParticipantHome, TRACKER: TrackerHome };

export default function Home() {
  const me = useMe();
  const { views, view } = useViews(me.data);
  // Known to be signed out, so people who are signed in never see the hero flash by.
  const isVisitor = !me.loading && !me.error && !me.data;
  const gate = (
    <MeGate me={me}>{(user) => {
      const RoleHome = HOMES[user.role];
      return <RoleHome user={user} view={view?.id} onReload={me.reload} />;
    }}</MeGate>
  );

  return (
    <Shell user={me.data} isPublic={isVisitor} views={views} view={view}>
      {isVisitor ? <PublicHome>{gate}</PublicHome> : gate}
    </Shell>
  );
}
