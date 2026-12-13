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
      {created && <SavedWithoutLogin created={created} />}
      <ErrorNote error={action.error} />
      <Button type="submit" disabled={action.busy} className="min-h-12 text-base">{t("addNow")}</Button>
      <Button type="button" variant="outline" disabled={action.busy} onClick={onLater}>{t("addLater")}</Button>
      {!created && <Button type="button" variant="ghost" disabled={action.busy} onClick={onBack}>{t("back")}</Button>}
    </form>
  );
}
