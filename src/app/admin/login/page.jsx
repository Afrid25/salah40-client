"use client";

import { useEffect } from "react";
import { LogOut } from "lucide-react";
import { AdminSignIn, useMe } from "@/components/auth";
import { Loaded, Loading } from "@/components/parts";
import { Shell } from "@/components/shell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/api";
import { useText } from "@/lib/hooks";

const ADMIN_HOME = "/";
const SIGNED_IN_AS = { MENTOR: "signedInAsMentor", PARTICIPANT: "signedInAsParticipant" };

/** Someone else is signed in on this browser: say so, and let them sign out to sign in here. */
function SignedInAsOther({ role }) {
  const { t } = useText();
  return (
    <div className="grid gap-3">
      <Alert role="status"><AlertDescription className="leading-relaxed">{t(SIGNED_IN_AS[role] ?? "signedInAsOther")}</AlertDescription></Alert>
      <Button className="min-h-11" onClick={() => signOut("/admin/login")}><LogOut aria-hidden="true" />{t("signOut")}</Button>
    </div>
  );
}

function AdminLogin({ user, onDone }) {
  if (!user) return <AdminSignIn onDone={onDone} />;
  if (user.role === "ADMIN") return <Loading />; // on the way to the dashboard
  return <SignedInAsOther role={user.role} />;
}

/** Deliberately linked from nowhere. The server decides who may enter; this only offers the form. */
export default function Page() {
  const me = useMe();
  const isAdmin = me.data?.role === "ADMIN";
  useEffect(() => {
    if (isAdmin) window.location.replace(ADMIN_HOME);
  }, [isAdmin]);
  return (
    <Shell>
      <div className="mx-auto w-full max-w-md py-4">
        <Loaded from={me}>{(user) => <AdminLogin user={user} onDone={me.reload} />}</Loaded>
      </div>
    </Shell>
  );
}
