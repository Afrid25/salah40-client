"use client";

import { useState } from "react";
import { AtSign, Copy, CopyCheck, KeyRound, LockKeyhole } from "lucide-react";
import { ErrorNote, Field, Form, Loaded, Modal, Panel, PasswordField } from "@/components/parts";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useAction, useLoad, useText } from "@/lib/hooks";

// The server's own limits, so most mistakes are caught before sending.
export const USERNAME_PATTERN = "[a-zA-Z0-9_.]{3,30}";
export const MIN_PASSWORD = 8;
export const MAX_PASSWORD = 128;

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    throw { code: "COPY_FAILED" }; // refused, or an old browser: they can select it instead
  }
}

function NewPassword() {
  const { t } = useText();
  return <PasswordField label={t("password")} icon={LockKeyhole} name="password" autoComplete="new-password" minLength={MIN_PASSWORD} maxLength={MAX_PASSWORD} required />;
}

function CreateForm({ path, onCreated }) {
  const { t } = useText();
  const action = useAction();
  const create = async ({ username, password, consent }) => onCreated(await api.post(path, { username, password, consent: consent === "on" }));
  return (
    <Form action={action} submitLabel={t("confirm")} onSubmit={create}>
      <div className="grid gap-1">
        <Field label={t("username")} icon={AtSign} name="username" pattern={USERNAME_PATTERN} title={t("usernameRule")}
          autoComplete="off" autoCapitalize="none" spellCheck={false} aria-describedby="username-hint" required />
        <p id="username-hint" className="text-sm leading-relaxed text-muted-foreground">{t("usernameHint")} {t("usernameRule")}</p>
      </div>
      <NewPassword />
      <label className="flex min-h-11 items-center gap-3 leading-relaxed">
        <input type="checkbox" name="consent" required className="size-5 shrink-0" />{t("guardianConsent")}
      </label>
    </Form>
  );
}

/** The new username, large enough to read out, with a button to copy it. Never the password. */
export function UsernameCopy({ username }) {
  const { t } = useText();
  const [isCopied, setCopied] = useState(false);
  const action = useAction();
  const copy = () => action.run(async () => { await copyText(username); setCopied(true); });
  const Icon = isCopied ? CopyCheck : Copy;
  return (
    <>
      <p className="rounded-xl bg-muted p-4 text-center font-mono text-xl break-all select-all">{username}</p>
      <ErrorNote error={action.error} />
      <Button variant="outline" onClick={copy}><Icon aria-hidden="true" /><span aria-live="polite">{t(isCopied ? "copied" : "copyUsername")}</span></Button>
    </>
  );
}

function Created({ username, close }) {
  const { t } = useText();
  return (
    <>
      <UsernameCopy username={username} />
      <Button onClick={close}>{t("close")}</Button>
    </>
  );
}

function CreateDialog({ path, close }) {
  const { t } = useText();
  const [username, setUsername] = useState(null);
  return (
    <Modal title={t(username ? "loginCreated" : "createLogin")} help={t(username ? "passwordOnce" : "createLoginHelp")} close={close}>
      {username ? <Created username={username} close={close} /> : <CreateForm path={path} onCreated={(made) => setUsername(made.username)} />}
    </Modal>
  );
}

function ResetDialog({ path, username, close }) {
  const { t } = useText();
  const action = useAction();
  const [isDone, setDone] = useState(false);
  const reset = async ({ password }) => { await api.post(`${path}/password`, { password }); setDone(true); };
  return (
    <Modal title={t(isDone ? "passwordChanged" : "resetPassword")} help={t(isDone ? "passwordOnce" : "resetPasswordHelp", { username })} close={close}>
      {isDone ? <Button onClick={close}>{t("close")}</Button> : (
        <Form action={action} submitLabel={t("confirm")} onSubmit={reset}><NewPassword /></Form>
      )}
    </Modal>
  );
}

function LoginState({ path, username, reload }) {
  const { t } = useText();
  const [dialog, setDialog] = useState(null);
  const close = () => { setDialog(null); reload(); };
  const button = username ? { name: "reset", label: "resetPassword", variant: "outline" } : { name: "create", label: "createLogin" };
  return (
    <>
      {dialog === "create" && <CreateDialog path={path} close={close} />}
      {dialog === "reset" && <ResetDialog path={path} username={username} close={close} />}
      <p className="leading-relaxed">{username ? <>{t("username")}: <strong className="font-mono break-all">{username}</strong></> : t("noLoginYet")}</p>
      <Button variant={button.variant} onClick={() => setDialog(button.name)}><KeyRound aria-hidden="true" />{t(button.label)}</Button>
    </>
  );
}

/** For the mentor the child has now. Anyone else gets NOT_FOUND, such as a mentor from an earlier cycle, and sees nothing. */
export function ChildLogin({ enrollmentId, onChange }) {
  const { t } = useText();
  const path = `/enrollments/${enrollmentId}/login`;
  const login = useLoad(path, () => api.get(path));
  if (login.error?.code === "NOT_FOUND") return null;
  return (
    <Panel title={t("childLogin")}>
      <Loaded from={login}>{({ username }) => <LoginState path={path} username={username} reload={() => { login.reload(); onChange?.(); }} />}</Loaded>
    </Panel>
  );
}
