"use client";

import { useState } from "react";
import { Copy, CopyCheck, LockKeyhole, Wand2 } from "lucide-react";
import { copyText, MAX_PASSWORD, MIN_PASSWORD } from "@/components/child-login";
import { ErrorNote, Form, Modal, PasswordField } from "@/components/parts";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useAction, useText } from "@/lib/hooks";

const GENERATED_LENGTH = 10;
// No 0/O, 1/l/I: easy to read out over the phone.
const ALPHABET = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** A random password from the browser's secure generator. */
function generatePassword() {
  const bytes = crypto.getRandomValues(new Uint32Array(GENERATED_LENGTH));
  return Array.from(bytes, (n) => ALPHABET[n % ALPHABET.length]).join("");
}

/** A password box with show/hide and a button that fills a random one. */
export function MentorPasswordField({ label, hint, value, setValue, required = false }) {
  const { t } = useText();
  return (
    <div className="grid gap-2">
      <PasswordField label={label} hint={hint} icon={LockKeyhole} name="password" autoComplete="new-password" value={value}
        onChange={(e) => setValue(e.target.value)} minLength={MIN_PASSWORD} maxLength={MAX_PASSWORD} required={required} />
      <Button type="button" variant="outline" className="justify-self-start" onClick={() => setValue(generatePassword())}>
        <Wand2 aria-hidden="true" />{t("generatePassword")}
      </Button>
    </div>
  );
}

/** What the Admin just typed, shown once so they can pass it on. */
export function CredentialsDialog({ email, password, close }) {
  const { t } = useText();
  const action = useAction();
  const [isCopied, setCopied] = useState(false);
  const copy = () => action.run(async () => { await copyText(`${email}\n${password}`); setCopied(true); });
  const Icon = isCopied ? CopyCheck : Copy;
  return (
    <Modal title={t("mentorCredentials")} help={`${t("giveToMentor")} ${t("shownOnce")}`} close={close}>
      <dl className="grid gap-2 rounded-xl bg-muted p-4 font-mono break-all select-all">
        <div><dt className="sr-only">{t("email")}</dt><dd>{email}</dd></div>
        <div><dt className="sr-only">{t("password")}</dt><dd className="text-xl">{password}</dd></div>
      </dl>
      <ErrorNote error={action.error} />
      <Button variant="outline" onClick={copy}><Icon aria-hidden="true" /><span aria-live="polite">{t(isCopied ? "copied" : "copyDetails")}</span></Button>
      <Button onClick={close}>{t("close")}</Button>
    </Modal>
  );
}

/** Sets or replaces an existing mentor's password; then shows it once. */
export function SetPasswordDialog({ mentor, close }) {
  const { t } = useText();
  const action = useAction();
  const [password, setPassword] = useState("");
  const [saved, setSaved] = useState(null);
  if (saved) return <CredentialsDialog email={mentor.email} password={saved} close={close} />;
  const save = async () => { await api.put(`/admin/mentors/${mentor._id}/password`, { password }); setSaved(password); };
  return (
    <Modal title={`${t("setPassword")}: ${mentor.name}`} help={t("setPasswordHelp")} close={close}>
      <Form action={action} submitLabel={t("setPassword")} onSubmit={save}>
        <MentorPasswordField label={t("password")} value={password} setValue={setPassword} required />
      </Form>
      <Button variant="ghost" onClick={close}>{t("cancel")}</Button>
    </Modal>
  );
}
