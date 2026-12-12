"use client";

import { useState } from "react";
import { ErrorNote, Form, Loaded, Modal, Panel, Select } from "@/components/parts";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useAction, useLoad, useText } from "@/lib/hooks";
import { withLinks } from "@/lib/links";

const PAGE_SIZE = 100; // the most the server sends at once

/** Everyone in a cycle, however many pages that takes. */
async function loadEnrollments(cycleId) {
  const get = (page) => api.page(`/enrollments?cycleId=${cycleId}&limit=${PAGE_SIZE}&page=${page}`);
  const first = await get(1);
  const pages = Math.ceil(first.meta.total / PAGE_SIZE);
  const rest = await Promise.all(Array.from({ length: Math.max(pages - 1, 0) }, (_, i) => get(i + 2)));
  return withLinks([first, ...rest].flatMap((p) => p.data), "participantId");
}

/** Those in `from` who are not yet in `to`. */
async function loadMissing(from, to) {
  const [before, now] = await Promise.all([loadEnrollments(from), loadEnrollments(to)]);
  const joined = new Set(now.map((e) => e.participantId._id));
  return before.filter((e) => !e.participantId.archivedAt && !joined.has(e.participantId._id));
}

const enroll = (enrollment, cycle, mentorId) =>
  api.post("/admin/enrollments", { participantId: enrollment.participantId._id, cycleId: cycle._id, mentorId });

/** Children are not carried over by themselves, so the Admin brings them, each to the mentor they had. */
export function EnrollEveryone({ from, cycle, done }) {
  const { t } = useText();
  const missing = useLoad(`missing|${from}|${cycle._id}`, () => loadMissing(from, cycle._id));
  const action = useAction();
  const [refused, setRefused] = useState(0);
  const addAll = (people) => action.run(async () => {
    let count = 0;
    for (const person of people) await enroll(person, cycle, person.mentorId).catch(() => { count += 1; });
    setRefused(count);
    missing.reload();
    if (count === 0) done();
  });
  if (missing.data?.length === 0) return null;
  return (
    <Panel title={t("nextCycle", { n: cycle.number })}>
      <Loaded from={missing}>{(people) => (
        <>
          <p className="leading-relaxed">{t("notEnrolled", { n: people.length })}</p>
          {refused > 0 && <p role="alert" className="leading-relaxed text-late">{t("notAdded", { n: refused })}</p>}
          <ErrorNote error={action.error} />
          <Button disabled={action.busy} onClick={() => addAll(people)}>{t("enrollAll", { n: cycle.number })}</Button>
        </>
      )}</Loaded>
    </Panel>
  );
}

/** One child, perhaps to a different mentor. */
export function EnrollDialog({ enrollment, cycle, mentors, close, done }) {
  const { t } = useText();
  const action = useAction();
  return (
    <Modal title={enrollment.participantId.displayName} help={t("enrollHelp", { n: cycle.number })} close={close}>
      <Form action={action} submitLabel={t("confirm")} onSubmit={async ({ mentorId }) => { await enroll(enrollment, cycle, mentorId); done(); }}>
        <Select label={t("mentor")} name="mentorId" defaultValue={enrollment.mentorId} required>{mentors.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}</Select>
      </Form>
    </Modal>
  );
}
