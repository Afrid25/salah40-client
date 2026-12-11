"use client";

import { AdminHome } from "@/components/admin";
import { MeGate, useMe } from "@/components/auth";
import { ReplaceAuthenticator } from "@/components/recovery";
import { MentorHome, ParticipantHome, TrackerHome } from "@/components/people";
import { PublicHome } from "@/components/public-hero";
import { Shell } from "@/components/shell";
import { useTabs } from "@/lib/use-tabs";

const HOMES = { ADMIN: AdminHome, MENTOR: MentorHome, PARTICIPANT: ParticipantHome, TRACKER: TrackerHome };

function SignedIn({ user, view, onReload }) {
  const RoleHome = HOMES[user.role];
  const isStaff = user.role === "ADMIN" || user.role === "MENTOR";
  return (
    <>
      <RoleHome view={view} />
      {isStaff && <ReplaceAuthenticator onDone={onReload} />}
    </>
  );
}

export default function Home() {
  const me = useMe();
  const { tabs, view } = useTabs(me.data);
  // Known to be signed out, so people who are signed in never see the hero flash by.
  const isVisitor = !me.loading && !me.error && !me.data;
  const gate = <MeGate me={me}>{(user) => <SignedIn user={user} view={view} onReload={me.reload} />}</MeGate>;

  return (
    <Shell user={me.data} isPublic={isVisitor} tabs={tabs} view={view}>
      {isVisitor ? <PublicHome>{gate}</PublicHome> : gate}
    </Shell>
  );
}
