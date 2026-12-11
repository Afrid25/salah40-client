"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Field, Form, Panel } from "@/components/parts";
import { api } from "@/lib/api";
import { useAction, useText } from "@/lib/hooks";

// Tokens come after the #, so they are never sent to any server as part of an address.
const linkToken = () => window.location.hash.slice(1);

function Done({ text }) {
  const { t } = useText();
  return (
    <Panel title={text}>
      <Link href="/" className={buttonVariants()}>{t("signIn")}</Link>
    </Panel>
  );
}

export function ForgotPassword() {
  const { t } = useText();
  const action = useAction();
  const [sent, setSent] = useState(false);
  if (sent) return <Done text={t("resetSent")} />;
  return (
    <Panel title={t("forgotPassword")}>
      <p className="leading-relaxed text-muted-foreground">{t("forgotHelp")}</p>
      <Form action={action} submitLabel={t("sendLink")} onSubmit={async (v) => { await api.post("/legacy-auth/password/forgot", v); setSent(true); }}>
        <Field label={t("email")} name="email" type="email" autoComplete="username" required />
      </Form>
    </Panel>
  );
}

export function ResetPassword() {
  const { t } = useText();
  const action = useAction();
  const [done, setDone] = useState(false);
  if (done) return <Done text={t("passwordChanged")} />;
  return (
    <Panel title={t("choosePassword")}>
      <Form action={action} submitLabel={t("save")} onSubmit={async ({ password }) => { await api.post("/legacy-auth/password/reset", { token: linkToken(), password }); setDone(true); }}>
        <Field label={t("newPassword", { n: 12 })} name="password" type="password" autoComplete="new-password" minLength={12} required />
      </Form>
    </Panel>
  );
}

export function RecoverMfa() {
  const { t } = useText();
  const action = useAction();
  async function start({ password }) {
    await api.post("/legacy-auth/mfa/recover", { token: linkToken(), password });
    window.location.replace("/"); // which asks them to set up the new authenticator
  }
  return (
    <Panel title={t("recoverTitle")}>
      <p className="leading-relaxed text-muted-foreground">{t("recoverHelp")}</p>
      <Form action={action} submitLabel={t("continue")} onSubmit={start}>
        <Field label={t("password")} name="password" type="password" autoComplete="current-password" required />
      </Form>
      <Link href="/forgot-password" className={buttonVariants({ variant: "link" })}>{t("forgotPassword")}</Link>
    </Panel>
  );
}

/** For staff changing phones. */
export function ReplaceAuthenticator({ onDone }) {
  const { t } = useText();
  const action = useAction();
  return (
    <details className="rounded-xl border p-4">
      <summary className="min-h-11 cursor-pointer content-center leading-relaxed">{t("replaceMfa")}</summary>
      <Form action={action} submitLabel={t("continue")} onSubmit={async (v) => { await api.post("/legacy-auth/mfa/replace", v); onDone(); }}>
        <p className="leading-relaxed text-muted-foreground">{t("replaceMfaHelp")}</p>
        <Field label={t("password")} name="password" type="password" autoComplete="current-password" required />
        <Field label={t("currentCode")} name="code" autoComplete="one-time-code" autoCapitalize="characters" minLength={6} required />
      </Form>
    </details>
  );
}
