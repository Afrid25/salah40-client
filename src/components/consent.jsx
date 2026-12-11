"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, Form } from "@/components/parts";
import { api } from "@/lib/api";
import { useAction, useText } from "@/lib/hooks";

/** Undoes a withdrawal. Consent first comes from the mentor, when they create the child's login. */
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

const HELP = { NONE: "consentFromMentor", GRANTED: "consentGiven", WITHDRAWN: "consentWithdrawn" };

export function ConsentDialog({ person, today, close, done }) {
  const { t } = useText();
  const path = `/admin/participants/${person._id}/consent`;
  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="leading-relaxed">{person.displayName}</DialogTitle>
          <DialogDescription className="leading-relaxed">{t(HELP[person.consentStatus])}</DialogDescription>
        </DialogHeader>
        {person.consentStatus === "GRANTED" && <ManageForms path={path} person={person} done={done} />}
        {person.consentStatus === "WITHDRAWN" && <GrantForm path={path} today={today} done={done} />}
      </DialogContent>
    </Dialog>
  );
}
