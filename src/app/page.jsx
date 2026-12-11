"use client";

import { AdminHome } from "@/components/admin";
import { MeGate, useMe } from "@/components/auth";
import { ReplaceAuthenticator } from "@/components/recovery";
import { MentorHome, ParticipantHome, TrackerHome } from "@/components/people";
import { PublicHero } from "@/components/public-hero";
import { Shell } from "@/components/shell";

const HOMES = { ADMIN: AdminHome, MENTOR: MentorHome, PARTICIPANT: ParticipantHome, TRACKER: TrackerHome };

function SignedIn({ user, onReload }) {
  const RoleHome = HOMES[user.role];
  const isStaff = user.role === "ADMIN" || user.role === "MENTOR";
  return (
    <>
      <RoleHome />
      {isStaff && <ReplaceAuthenticator onDone={onReload} />}
    </>
  );
}

export default function Home() {
  const me = useMe();
  // Known to be signed out, so people who are signed in never see the hero flash by.
  const isVisitor = !me.loading && !me.error && !me.data;
  const gate = <MeGate me={me}>{(user) => <SignedIn user={user} onReload={me.reload} />}</MeGate>;

  return (
    <Shell user={me.data} isPublic={isVisitor}>
      {isVisitor ? (
        <div className="grid gap-4 lg:grid-cols-[3fr_2fr] lg:items-center lg:gap-10">
          <PublicHero />
          {gate}
        </div>
      ) : gate}
    </Shell>
  );
}
