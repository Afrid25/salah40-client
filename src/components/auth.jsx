"use client";

import { useEffect, useState } from "react";
import { AtSign, LockKeyhole, UserCheck, UserRound } from "lucide-react";
import { LogoMark } from "@/components/brand";
import { GoogleIcon } from "@/components/brand-icons";
import { Card, CardContent } from "@/components/ui/card";
import { ErrorNote, Field, Form, Loaded, PasswordField, Segmented } from "@/components/parts";
import { api, signInWithGoogle, signInWithUsername } from "@/lib/api";
import { useAction, useLoad, useText } from "@/lib/hooks";

const TABS = [
  { value: "USER", label: "userAccount", icon: UserRound },
  { value: "MENTOR", label: "mentorAccount", icon: UserCheck },
];

const errorInAddress = () => {
  const code = new URLSearchParams(window.location.search).get("error");
  return code && { code };
};

/** Why Google sent someone back, read from ?error= once and then cleared, so a reload does not repeat it. */
function useReturnError() {
  const [error, setError] = useState(errorInAddress);
  useEffect(() => {
    if (errorInAddress()) window.history.replaceState(null, "", window.location.pathname);
  }, []);
  return [error, () => setError(null)];
}

/** White in both themes, as Google asks. `portal` is checked by the server, along with the role. */
function GoogleButton({ portal, returnPath, returnError, clearReturnError }) {
  const { t } = useText();
  const { busy, error, run } = useAction();
  const start = () => { clearReturnError(); run(() => signInWithGoogle(portal, returnPath)); };
  return (
    <div className="grid gap-4">
      <ErrorNote error={error ?? returnError} />
      <button type="button" disabled={busy} onClick={start}
        className="flex h-12 w-full items-center justify-center gap-3 rounded-lg border border-[#747775] bg-white px-4 text-base font-medium text-[#1f1f1f] hover:bg-[#f2f2f2] focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60">
        <GoogleIcon className="size-5 shrink-0" />{t("googleSignIn")}
      </button>
    </div>
  );
}

function SignInCard({ title, children }) {
  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardContent className="grid gap-5">
        <div className="grid justify-items-center gap-2">
          <LogoMark className="size-16 rounded-2xl" />
          <h2 className="text-xl leading-relaxed font-bold">{title}</h2>
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

const Note = ({ children }) => <p className="text-center text-sm leading-relaxed text-muted-foreground">{children}</p>;

/** Children use the username and password their mentor gave them. */
function UserSignIn({ onDone }) {
  const { t } = useText();
  const action = useAction();
  const signIn = async ({ username, password }) => { await signInWithUsername(username, password); onDone(); };
  return (
    <>
      <Form action={action} submitLabel={t("signIn")} onSubmit={signIn}>
        <Field label={t("username")} icon={AtSign} name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required />
        <PasswordField label={t("password")} icon={LockKeyhole} name="password" autoComplete="current-password" required />
      </Form>
      <Note>{t("askMentor")}</Note>
    </>
  );
}

/** The public page. The server decides the real role; a wrong tab only fails to sign in. */
function SignIn({ onDone }) {
  const { t } = useText();
  const [returnError, clearReturnError] = useReturnError();
  const [tab, setTab] = useState(returnError ? "MENTOR" : "USER"); // only Google sends anyone back with an error
  const choose = (next) => { clearReturnError(); setTab(next); };
  return (
    <SignInCard title={t("signInTitle")}>
      <Segmented label={t("accountType")} value={tab} onChange={choose} options={TABS.map((o) => ({ ...o, label: t(o.label) }))} />
      {tab === "USER" ? <UserSignIn onDone={onDone} /> : (
        <>
          <GoogleButton portal="mentor" returnPath="/" returnError={returnError} clearReturnError={clearReturnError} />
          <Note>{t("mentorGoogleNote")}</Note>
        </>
      )}
    </SignInCard>
  );
}

export function AdminSignIn() {
  const { t } = useText();
  const [returnError, clearReturnError] = useReturnError();
  return (
    <SignInCard title={t("adminLogin")}>
      <GoogleButton portal="admin" returnPath="/admin/login" returnError={returnError} clearReturnError={clearReturnError} />
    </SignInCard>
  );
}

export function useMe() {
  return useLoad("me", () => api.get("/me"));
}

export function MeGate({ me, children }) {
  return <Loaded from={me}>{(user) => (user ? children(user) : <SignIn onDone={me.reload} />)}</Loaded>;
}
