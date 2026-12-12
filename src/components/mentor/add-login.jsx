"use client";

import Link from "next/link";
import { AtSign, LockKeyhole } from "lucide-react";
import { MAX_PASSWORD, MIN_PASSWORD } from "@/components/child-login";
import { ErrorNote, Field, PasswordField } from "@/components/parts";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useText } from "@/lib/hooks";
import { participantPath } from "@/lib/mentor-routes";

/** The participant is saved but has no login: say so, and offer their page to try later. */
function SavedWithoutLogin({ created }) {
  const { t } = useText();
  return (
    <Alert>
      <AlertDescription className="grid gap-2 leading-relaxed">
        <p>{t("loginNotMade", { name: created.name })}</p>
        <Link href={participantPath(created.enrollmentId)} className="inline-flex min-h-11 items-center font-medium text-info underline focus-visible:outline-2">{t("viewDetails")}</Link>
      </AlertDescription>
    </Alert>
  );
}

function ConsentBox({ checked, error, onChange }) {
  const { t } = useText();
  return (
    <div className="grid gap-1">
      <label className="flex min-h-11 items-center gap-3 leading-relaxed">
        <input type="checkbox" name="consent" checked={checked} onChange={(e) => onChange(e.target.checked)}
          aria-invalid={error ? true : undefined} aria-describedby={error ? "consent-error" : undefined} className="size-5 shrink-0" />
        {t("guardianConsent")}
      </label>
      {error && <p id="consent-error" role="alert" className="text-sm leading-relaxed text-destructive">{error}</p>}
    </div>
  );
}

/** Step 2: an optional login. Adding without one is always possible. */
export function LoginStep({ values, change, errors, message, action, created, onAdd, onLater, onBack }) {
  const { t } = useText();
  const submit = (event) => { event.preventDefault(); onAdd(); };
  return (
    <form noValidate onSubmit={submit} className="grid gap-4">
      <Field label={t("username")} icon={AtSign} name="username" value={values.username} autoComplete="off" autoCapitalize="none" spellCheck={false}
        onChange={(e) => change({ username: e.target.value })} hint={`${t("usernameHint")} ${t("usernameRule")}`} error={message(errors.username)} />
      <PasswordField label={t("password")} icon={LockKeyhole} name="password" value={values.password} autoComplete="new-password"
        minLength={MIN_PASSWORD} maxLength={MAX_PASSWORD} onChange={(e) => change({ password: e.target.value })} error={message(errors.password)} />
      <ConsentBox checked={values.consent} error={message(errors.consent)} onChange={(consent) => change({ consent })} />
      {created && <SavedWithoutLogin created={created} />}
      <ErrorNote error={action.error} />
      <Button type="submit" disabled={action.busy} className="min-h-12 text-base">{t("addNow")}</Button>
      <Button type="button" variant="outline" disabled={action.busy} onClick={onLater}>{t("addLater")}</Button>
      {!created && <Button type="button" variant="ghost" disabled={action.busy} onClick={onBack}>{t("back")}</Button>}
    </form>
  );
}
