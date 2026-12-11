"use client";

import Link from "next/link";
import { useState } from "react";
import { AtSign, LockKeyhole, Mail, ShieldCheck, UserCheck, UserRound } from "lucide-react";
import { LogoMark } from "@/components/brand";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ErrorNote, Field, Form, Loaded, Panel, PasswordField, Segmented } from "@/components/parts";
import { api, signOut } from "@/lib/api";
import { useAction, useLoad, useText } from "@/lib/hooks";

const ACCOUNT_TYPES = {
  USER: { label: "userAccount", icon: UserRound, loginId: "loginId", idIcon: AtSign },
  MENTOR: { label: "mentorAccount", icon: UserCheck, loginId: "email", idIcon: Mail },
  ADMIN: { label: "adminAccount", icon: ShieldCheck, loginId: "email", idIcon: Mail },
};
const PUBLIC_TYPES = ["USER", "MENTOR"];

/** Children ask their mentor for help. Staff can still reset their own password by email. */
function SignInHelp({ isUser }) {
  const { t } = useText();
  if (!isUser) return <Link href="/forgot-password" className={buttonVariants({ variant: "link" })}>{t("forgotPassword")}</Link>;
  return (
    <div className="grid justify-items-center gap-1 text-center">
      <p className="text-sm leading-relaxed text-muted-foreground">{t("askMentor")}</p>
      <Link href="/activate" className={buttonVariants({ variant: "link" })}>{t("haveCode")}</Link>
    </div>
  );
}

/** The server decides the real role; a wrong choice of type only fails to sign in. */
export function SignIn({ onDone, types = PUBLIC_TYPES }) {
  const { t } = useText();
  const action = useAction();
  const [type, setType] = useState(types[0]);
  const account = ACCOUNT_TYPES[type];
  const isUser = type === "USER";
  const choose = (next) => { action.clear(); setType(next); };
  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardContent className="grid gap-5">
        <div className="grid justify-items-center gap-2">
          <LogoMark className="size-16 rounded-2xl" />
          <h2 className="text-xl leading-relaxed font-bold">{t("signInTitle")}</h2>
        </div>
        {types.length > 1 && (
          <Segmented label={t("accountType")} value={type} onChange={choose}
            options={types.map((value) => ({ value, label: t(ACCOUNT_TYPES[value].label), icon: ACCOUNT_TYPES[value].icon }))} />
        )}
        <Form key={type} action={action} submitLabel={t("signIn")} onSubmit={async (v) => { await api.post("/legacy-auth/login", { ...v, accountType: type }); onDone(); }}>
          <Field label={t(account.loginId)} icon={account.idIcon} name="loginId" type={isUser ? "text" : "email"} autoComplete="username" autoCapitalize="none" required />
          <PasswordField label={t("password")} icon={LockKeyhole} name="password" autoComplete="current-password" required />
        </Form>
        <SignInHelp isUser={isUser} />
      </CardContent>
    </Card>
  );
}

export function Activate() {
  const { t } = useText();
  const action = useAction();
  async function activate(values) {
    await api.post("/legacy-auth/activate", values);
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full reload clears shared-phone memory
    window.location.assign("/");
  }
  return (
    <Panel title={t("activate")}>
      <Form action={action} submitLabel={t("activate")} onSubmit={activate}>
        <Field label={t("participantCode")} name="participantCode" autoComplete="username" placeholder="S40-XXXXXX" autoCapitalize="characters" required />
        <Field label={t("activationCode")} name="code" autoComplete="one-time-code" autoCapitalize="characters" required />
        <Field label={t("newPassword", { n: 8 })} name="password" type="password" autoComplete="new-password" minLength={8} required />
      </Form>
    </Panel>
  );
}

export function AcceptInvite() {
  const { t } = useText();
  const action = useAction();
  // The token is after the #, so it is never sent to any server as part of an address.
  const accept = async ({ password }) => {
    await api.post("/legacy-auth/accept-invite", { token: window.location.hash.slice(1), password });
    window.location.replace("/");
  };
  return (
    <Panel title={t("inviteTitle")}>
      <Form action={action} submitLabel={t("activate")} onSubmit={accept}>
        <Field label={t("newPassword", { n: 12 })} name="password" type="password" autoComplete="new-password" minLength={12} required />
      </Form>
    </Panel>
  );
}

const codeField = { name: "code", inputMode: "text", autoComplete: "one-time-code", autoCapitalize: "characters", required: true };

export function MfaVerify({ onDone }) {
  const { t } = useText();
  const action = useAction();
  return (
    <Panel title={t("mfaVerifyTitle")}>
      <p className="leading-relaxed text-muted-foreground">{t("mfaVerifyHelp")}</p>
      <Form action={action} submitLabel={t("confirm")} onSubmit={async (v) => { await api.post("/legacy-auth/mfa/verify", v); onDone(); }}>
        <Field label={t("code")} {...codeField} />
      </Form>
      <Button variant="ghost" onClick={signOut}>{t("signOut")}</Button>
    </Panel>
  );
}

export function MfaSetup({ onDone }) {
  const { t } = useText();
  const start = useAction();
  const confirm = useAction();
  const [key, setKey] = useState(null);
  const [codes, setCodes] = useState(null);

  if (codes) {
    return (
      <Panel title={t("recoveryTitle")}>
        <p className="leading-relaxed text-muted-foreground">{t("recoveryHelp")}</p>
        <ul className="grid grid-cols-2 gap-2 font-mono text-sm">{codes.map((c) => <li key={c}>{c}</li>)}</ul>
        <Button onClick={onDone}>{t("savedThem")}</Button>
      </Panel>
    );
  }
  return (
    <Panel title={t("mfaSetupTitle")}>
      {!key ? (
        <>
          <ErrorNote error={start.error} />
          <Button disabled={start.busy} onClick={() => start.run(async () => setKey(await api.post("/legacy-auth/mfa/setup")))}>{t("continue")}</Button>
        </>
      ) : (
        <>
          <p className="leading-relaxed text-muted-foreground">{t("mfaSetupHelp")}</p>
          <code className="rounded-lg bg-muted p-3 text-center break-all select-all">{key.secret}</code>
          <a href={key.url} className={buttonVariants({ variant: "outline" })}>{t("mfaOpenApp")}</a>
          <Form action={confirm} submitLabel={t("confirm")} onSubmit={async (v) => setCodes((await api.post("/legacy-auth/mfa/enable", v)).recoveryCodes)}>
            <Field label={t("code")} {...codeField} />
          </Form>
        </>
      )}
      <Button variant="ghost" onClick={signOut}>{t("signOut")}</Button>
    </Panel>
  );
}

export function useMe() {
  return useLoad("me", () => api.get("/me"));
}

export function MeGate({ me, children }) {
  return <Loaded from={me}>{(user) => {
    if (!user) return <SignIn onDone={me.reload} />;
    if (user.mfa === "SETUP") return <MfaSetup onDone={me.reload} />;
    if (user.mfa === "VERIFY") return <MfaVerify onDone={me.reload} />;
    return children(user);
  }}</Loaded>;
}
