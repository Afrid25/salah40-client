"use client";

import { AdminHome } from "@/components/admin";
import { MeGate, useMe } from "@/components/auth";
import { ReplaceAuthenticator } from "@/components/recovery";
import { MentorHome, ParticipantHome, TrackerHome } from "@/components/people";
import { Shell } from "@/components/shell";

const HOMES = { ADMIN: AdminHome, MENTOR: MentorHome, PARTICIPANT: ParticipantHome, TRACKER: TrackerHome };

export default function Home() {
  const me = useMe();
  return (
    <Shell user={me.data}>
      <MeGate me={me}>{(user) => {
        const RoleHome = HOMES[user.role];
        const isStaff = user.role === "ADMIN" || user.role === "MENTOR";
        return (
          <>
            <RoleHome />
            {isStaff && <ReplaceAuthenticator onDone={me.reload} />}
          </>
        );
      }}</MeGate>
    </Shell>
  );
}
