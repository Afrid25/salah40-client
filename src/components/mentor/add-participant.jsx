"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import Link from "next/link";
import { Users } from "lucide-react";
import { AddSuccess } from "@/components/mentor/add-success";
import { DetailsStep } from "@/components/mentor/add-details";
import { LoginStep } from "@/components/mentor/add-login";
import { detailErrors, EMPTY, hasErrors, loginErrors } from "@/components/mentor/add-rules";
import { useMentor, WithCycle } from "@/components/mentor/mentor-shell";
import { PageHeader } from "@/components/mentor/page-header";
import { Empty } from "@/components/parts";
import { currentCycle } from "@/components/progress";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import { useAction, useLoad, useText } from "@/lib/hooks";
import { PARTICIPANTS } from "@/lib/mentor-routes";
import { cn } from "@/lib/utils";

const STEPS = ["stepDetails", "stepLogin"];

const countOf = (cycleId) => api.page(`/enrollments?cycleId=${cycleId}&limit=1`).then(({ meta }) => meta.total);

/** Saves the participant once. A retry after a failed login reuses them rather than adding another. */
async function saveParticipant(values, cycle, created) {
  if (created) return created;
  const name = values.displayName.trim();
  const { enrollmentId } = await api.post("/participants", { displayName: name, birthDate: values.birthDate, cycleId: cycle._id });
  return { enrollmentId, name };
}

/** Steps, values and the one participant saved so far, with what each button does. */
function useAddFlow(cycle, today, onAdded) {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [created, setCreated] = useState(null);
  const [result, setResult] = useState(null);
  const action = useAction();
  const change = (patch) => setValues((v) => ({ ...v, ...patch }));

  function next() {
    const found = detailErrors(values, cycle, today);
    setErrors(found);
    if (!hasErrors(found)) setStep(1);
  }
  const finish = (saved, username) => {
    setResult({ ...saved, username });
    setValues(EMPTY); // the password goes with it
    onAdded();
  };
  async function add(withLogin) {
    const found = withLogin ? loginErrors(values) : {};
    setErrors(found);
    if (hasErrors(found)) return;
    await action.run(async () => {
      const saved = await saveParticipant(values, cycle, created);
      setCreated(saved);
      if (!withLogin) return finish(saved, null);
      const login = await api.post(`/enrollments/${saved.enrollmentId}/login`, { username: values.username.trim(), password: values.password, consent: true });
      finish(saved, login.username);
    });
  }
  function reset() {
    setStep(0); setValues(EMPTY); setErrors({}); setCreated(null); setResult(null); action.clear();
  }
  // Next keeps a page while another is open. After adding someone, coming back starts afresh;
  // a half-filled form is kept.
  const leave = useEffectEvent(() => { if (result) reset(); });
  useEffect(() => () => leave(), []);
  return { step, values, errors, created, result, action, change, next, add, reset, back: () => setStep(0) };
}

function StepMarker({ step }) {
  const { t } = useText();
  return (
    <ol className="grid grid-cols-2 gap-2" aria-label={t("stepOf", { n: step + 1, total: STEPS.length })}>
      {STEPS.map((label, i) => (
        <li key={label} aria-current={i === step ? "step" : undefined} className="grid gap-1.5 text-sm leading-relaxed">
          <span aria-hidden="true" className={cn("h-1.5 rounded-full", i <= step ? "bg-primary" : "bg-muted")} />
          <span className={i === step ? "font-semibold text-foreground" : "text-muted-foreground"}>{t("stepOf", { n: i + 1, total: STEPS.length })} · {t(label)}</span>
        </li>
      ))}
    </ol>
  );
}

function AddWizard({ cycle, today, onAdded }) {
  const { t, err } = useText();
  const flow = useAddFlow(cycle, today, onAdded);
  const heading = useRef(null);
  const hasMoved = useRef(false);
  const place = flow.result ? "done" : flow.step;
  useEffect(() => { // after a step changes, not on arrival, a screen reader hears where it is now
    if (hasMoved.current) heading.current?.focus();
    hasMoved.current = true;
  }, [place]);
  const message = (e) => e && (e.code ? err(e) : t(e.key));
  if (flow.result) return <AddSuccess result={flow.result} onAnother={flow.reset} headingRef={heading} />;
  const shared = { values: flow.values, change: flow.change, errors: flow.errors, message };
  return (
    <Card>
      <CardContent className="grid gap-5">
        <StepMarker step={flow.step} />
        <h2 ref={heading} tabIndex={-1} className="text-lg leading-relaxed font-semibold focus-visible:outline-2">{t(STEPS[flow.step])}</h2>
        {flow.step === 0
          ? <DetailsStep {...shared} cycle={cycle} today={today} onNext={flow.next} />
          : <LoginStep {...shared} action={flow.action} created={flow.created} onAdd={() => flow.add(true)} onLater={() => flow.add(false)} onBack={flow.back} />}
      </CardContent>
    </Card>
  );
}

/** "All participants (N)", counted in the cycle the mentor works in. */
function ListButton({ version }) {
  const { t } = useText();
  const { cycles } = useMentor();
  const cycleId = cycles.data && currentCycle(cycles.data.cycles)?._id;
  const count = useLoad(`count|${cycleId}|${version}`, () => (cycleId ? countOf(cycleId) : Promise.resolve(null)));
  const label = count.data == null ? t("allParticipants") : t("allParticipantsCount", { n: count.data });
  return <Link href={PARTICIPANTS} className={cn(buttonVariants(), "min-h-12 w-full text-base sm:w-auto")}><Users aria-hidden="true" />{label}</Link>;
}

export function AddParticipantPage() {
  const { t } = useText();
  const [version, setVersion] = useState(0);
  return (
    <>
      <PageHeader title={t("addParticipant")} help={t("addHelp")} action={<ListButton version={version} />} />
      <WithCycle>{({ today, cycle }) => (today > cycle.endDate
        ? <Empty>{t("addingClosed")}</Empty>
        : <AddWizard key={cycle._id} cycle={cycle} today={today} onAdded={() => setVersion((v) => v + 1)} />)}
      </WithCycle>
    </>
  );
}
