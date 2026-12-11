"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, Form } from "@/components/parts";
import { api } from "@/lib/api";
import { useAction, useText } from "@/lib/hooks";

function GrantForm({ path, today, done }) {
  const { t } = useText();
  const action = useAction();
  const grant = async ({ consentDate }) => {
    await api.post(path, { status: "GRANTED", method: "PAPER_FORM", consentDate, verified: true });
    done();
  };
  return (
    <Form action={action} submitLabel={t("recordConsent")} onSubmit={grant}>
      <Field label={t("consentDate")} name="consentDate" type="date" max={today} required />
      <label className="flex min-h-11 items-center gap-3 leading-relaxed">
        <input type="checkbox" required className="size-5 shrink-0" />{t("consentChecked")}
      </label>
    </Form>
  );
}

function ManageForms({ path, person, done }) {
  const { t } = useText();
  const naming = useAction();
  const withdrawing = useAction();
  const url = `/admin/participants/${person._id}/public-name`;
  const setName = async (v) => { await api.put(url, { publicName: v.publicName.trim() || null }); done(); };
  return (
    <>
      <Form action={naming} submitLabel={t("save")} onSubmit={setName}>
        <Field label={t("publicName", { code: person.publicCode })} name="publicName" defaultValue={person.publicName ?? ""} maxLength={30} />
      </Form>
      <details>
        <summary className="min-h-11 cursor-pointer content-center text-destructive">{t("withdrawConsent")}</summary>
        <Form action={withdrawing} submitLabel={t("withdrawConsent")} onSubmit={async (v) => { await api.post(path, { ...v, status: "WITHDRAWN" }); done(); }}>
          <p className="leading-relaxed text-muted-foreground">{t("withdrawHelp")}</p>
          <Field label={t("reason")} name="reason" minLength={3} required />
        </Form>
      </details>
    </>
  );
}

export function ConsentDialog({ person, today, close, done }) {
  const { t } = useText();
  const path = `/admin/participants/${person._id}/consent`;
  const granted = person.consentStatus === "GRANTED";
  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="leading-relaxed">{person.displayName}</DialogTitle>
          <DialogDescription className="leading-relaxed">{t(granted ? "consentGiven" : "consentNeededHelp")}</DialogDescription>
        </DialogHeader>
        {granted ? <ManageForms path={path} person={person} done={done} /> : <GrantForm path={path} today={today} done={done} />}
      </DialogContent>
    </Dialog>
  );
}

/** An Admin vouching for a mentor who lost their phone and recovery codes. */
export function RecoveryDialog({ mentor, close }) {
  const { t } = useText();
  const action = useAction();
  async function approve({ code, reason }) {
    await api.post(`/admin/mentors/${mentor._id}/mfa-recovery`, { code, reason, identityChecked: true });
    close();
  }
  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="leading-relaxed">{t("approveRecovery")}: {mentor.name}</DialogTitle>
          <DialogDescription className="leading-relaxed">{t("approveRecoveryHelp")}</DialogDescription>
        </DialogHeader>
        <Form action={action} submitLabel={t("sendLink")} onSubmit={approve}>
          <label className="flex min-h-11 items-center gap-3 leading-relaxed"><input type="checkbox" required className="size-5 shrink-0" />{t("identityChecked")}</label>
          <Field label={t("reason")} name="reason" minLength={3} required />
          <Field label={t("yourCode")} name="code" inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code" required />
        </Form>
        <Button variant="ghost" onClick={close}>{t("cancel")}</Button>
      </DialogContent>
    </Dialog>
  );
}
