"use client";

import { CircleCheck, CircleX, UserRound } from "lucide-react";
import { NAME_MAX } from "@/components/mentor/add-rules";
import { Field } from "@/components/parts";
import { Button } from "@/components/ui/button";
import { campaignAge } from "@/lib/eligibility";
import { useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

/** What the age rule will say, shown as soon as a full date is in. The server checks again. */
function EligibilityPreview({ birthDate, cycle, today }) {
  const { t } = useText();
  const age = campaignAge(birthDate, cycle.startDate, today);
  const Icon = age?.isEligible ? CircleCheck : CircleX;
  return (
    <div aria-live="polite" className="min-h-6">
      {age && (
        <p className={cn("flex items-start gap-2 rounded-lg px-3 py-2 leading-relaxed", age.isEligible ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive")}>
          <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <span>
            <strong className="block font-semibold">{t(age.isEligible ? "eligibility" : "notEligible")}</strong>
            <span className="text-sm">{t("ageOnStart", { n: age.age })}</span>
          </span>
        </p>
      )}
    </div>
  );
}

/** Step 1: the name and date of birth. */
export function DetailsStep({ values, change, errors, message, cycle, today, onNext }) {
  const { t } = useText();
  const submit = (event) => { event.preventDefault(); onNext(); };
  return (
    <form noValidate onSubmit={submit} className="grid gap-4">
      <Field label={t("fullName")} icon={UserRound} name="displayName" value={values.displayName} maxLength={NAME_MAX} autoComplete="off"
        onChange={(e) => change({ displayName: e.target.value })} error={message(errors.displayName)} required />
      <Field label={t("birthDate")} name="birthDate" type="date" value={values.birthDate} max={today}
        onChange={(e) => change({ birthDate: e.target.value })} hint={t("birthDateHelp")} error={message(errors.birthDate)} required />
      <EligibilityPreview birthDate={values.birthDate} cycle={cycle} today={today} />
      <Button type="submit" className="min-h-12 text-base">{t("nextStep")}</Button>
    </form>
  );
}
