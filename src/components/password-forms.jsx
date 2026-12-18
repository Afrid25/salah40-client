"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { CircleCheck, KeyRound, LockKeyhole, Mail } from "lucide-react";
import { Note, SignInCard } from "@/components/auth";
import { ErrorNote, Field, Form, Panel, PasswordField } from "@/components/parts";
import { buttonVariants } from "@/components/ui/button";
import { api, requestReset, resetPassword } from "@/lib/api";
import { useAction, useText } from "@/lib/hooks";

export const MIN_PASSWORD = 8;

// The link from the email carries its secret after the #, which no server ever sees.
const readToken = () => new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "";
const neverChanges = () => () => {};

export function Done({ children }) {
  return (
    <p role="status" className="flex items-start gap-3 rounded-xl bg-secondary p-4 leading-relaxed">
      <CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-success" />{children}
    </p>
  );
}

function NewPassword({ label, name }) {
  return <PasswordField label={label} icon={LockKeyhole} name={name} autoComplete="new-password" minLength={MIN_PASSWORD} maxLength={128} required />;
}

/** Says the same thing whoever asks, so nobody can learn who has an account. */
export function ForgotPassword() {
  const { t } = useText();
  const action = useAction();
  const [isSent, setSent] = useState(false);
  return (
    <SignInCard title={t("forgotTitle")}>
      {isSent ? <Done>{t("resetSent")}</Done> : (
        <>
          <Note>{t("forgotHelp")}</Note>
          <Form action={action} submitLabel={t("sendLink")} reserveError onSubmit={async ({ email }) => { await requestReset(email.trim()); setSent(true); }}>
            <Field label={t("email")} icon={Mail} name="email" type="email" autoComplete="username" required />
          </Form>
          <Note>{t("askMentor")}</Note>
        </>
      )}
      <Link href="/" className={buttonVariants({ variant: "ghost" })}>{t("backToSignIn")}</Link>
    </SignInCard>
  );
}

export function ResetPassword() {
  const { t } = useText();
  const action = useAction();
  const token = useSyncExternalStore(neverChanges, readToken, () => null);
  const [isDone, setDone] = useState(false);
  const save = async ({ password }) => { await resetPassword(token, password); setDone(true); };
  const needsNewLink = token === "" || action.error?.code === "INVALID_TOKEN";
  return (
    <SignInCard title={t("newPasswordTitle")}>
      {isDone && <Done>{t("passwordChangedSignIn")}</Done>}
      {!isDone && needsNewLink && <ErrorNote error={{ code: "INVALID_TOKEN" }} />}
      {!isDone && token && !needsNewLink && (
        <Form action={action} submitLabel={t("save")} reserveError onSubmit={save}><NewPassword label={t("newPassword")} name="password" /></Form>
      )}
      <Link href={needsNewLink ? "/forgot-password" : "/"} className={buttonVariants({ variant: isDone ? "default" : "ghost" })}>
        {t(needsNewLink ? "askNewLink" : "backToSignIn")}
      </Link>
    </SignInCard>
  );
}

/** For an Admin or a mentor, who may also have no password at all and use Google. */
export function ChangePassword() {
  const { t } = useText();
  const action = useAction();
  const [isDone, setDone] = useState(false);
  const save = async (values) => { setDone(false); await api.post("/me/password", values); setDone(true); };
  return (
    <Panel title={t("changePassword")} action={<KeyRound aria-hidden="true" className="size-5 text-info" />}>
      {isDone && <Done>{t("passwordChangedHere")}</Done>}
      <Form action={action} submitLabel={t("changePassword")} onSubmit={save}>
        <PasswordField label={t("currentPassword")} icon={LockKeyhole} name="currentPassword" autoComplete="current-password" required />
        <NewPassword label={t("newPassword")} name="newPassword" />
      </Form>
      <Link href="/forgot-password" className="inline-flex min-h-11 items-center rounded-lg text-sm font-medium text-info hover:underline focus-visible:outline-2">{t("forgotPassword")}</Link>
    </Panel>
  );
}
