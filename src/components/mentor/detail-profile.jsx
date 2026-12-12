"use client";

import { Field, Form, Panel } from "@/components/parts";
import { api } from "@/lib/api";
import { useAction, useText } from "@/lib/hooks";

/** Correcting a name is allowed. The birth date decides eligibility, so the server keeps it fixed. */
export function ProfileSection({ enrollmentId, person, onSaved }) {
  const { t } = useText();
  const action = useAction();
  const rename = async (values) => { await api.patch(`/enrollments/${enrollmentId}/participant`, values); onSaved(); };
  return (
    <Panel title={t("correctName")}>
      <Form key={person.displayName} action={action} submitLabel={t("save")} onSubmit={rename}>
        <Field label={t("name")} name="displayName" defaultValue={person.displayName} maxLength={100} required />
      </Form>
      <p className="text-sm leading-relaxed text-muted-foreground">{t("nameOnlyHelp")}</p>
    </Panel>
  );
}
