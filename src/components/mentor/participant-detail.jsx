"use client";

import { useState } from "react";
import { ChildLogin } from "@/components/child-login";
import { ProfileSection } from "@/components/mentor/detail-profile";
import { Overview } from "@/components/mentor/detail-overview";
import { WithCycle } from "@/components/mentor/mentor-shell";
import { NotFoundPage, PageHeader } from "@/components/mentor/page-header";
import { StatusAvatar } from "@/components/mentor/review-status";
import { Loaded, Panel } from "@/components/parts";
import { CampaignDay } from "@/components/prayer-day";
import { loadProgress } from "@/components/progress";
import { QazaList } from "@/components/qaza";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { useLoad, useText } from "@/lib/hooks";
import { PARTICIPANTS } from "@/lib/mentor-routes";
import { useHash } from "@/lib/views";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { id: "overview", label: "secOverview" },
  { id: "attendance", label: "secAttendance" },
  { id: "qaza", label: "qazaTitle" },
  { id: "login", label: "childLogin" },
  { id: "profile", label: "tabProfile" },
];

/** Progress, keeping the last answer on screen while a fresh one loads, so nothing jumps. */
function useProgress(enrollmentId) {
  const progress = useLoad(`detail|${enrollmentId}`, () => loadProgress(enrollmentId));
  const [seen, setSeen] = useState(null);
  if (progress.data && progress.data !== seen) setSeen(progress.data);
  return { ...progress, data: progress.data ?? seen, loading: progress.loading && !seen };
}

/** Their roster line: username, who added them and where they stand with review. */
function useEntry(enrollmentId) {
  const path = `/roster?enrollmentId=${enrollmentId}`;
  return useLoad(`entry|${path}`, async () => (await api.get(path))[0] ?? null);
}

function SectionTabs({ open }) {
  const { t } = useText();
  return (
    <nav aria-label={t("sections")}>
      <ul className="flex flex-wrap gap-2">
        {SECTIONS.map(({ id, label }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={id === open ? "page" : undefined}
              className={cn("inline-flex min-h-11 items-center rounded-full border px-4 text-sm leading-relaxed font-medium focus-visible:outline-2",
                id === open ? "border-active bg-active text-primary-foreground" : "bg-card text-muted-foreground hover:border-info hover:text-foreground")}>
              {t(label)}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Section({ open, id, progress, today, saved, version }) {
  const { t } = useText();
  const { cycle, person } = progress.data;
  if (open === "attendance") return <Panel title={t("dayRecord")}><CampaignDay enrollmentId={id} today={today} cycle={cycle} name={person.displayName} canQueue onSaved={saved} /></Panel>;
  if (open === "qaza") return <Panel title={t("qazaTitle")}><QazaList key={version} enrollmentId={id} today={today} role="MENTOR" onSaved={saved} /></Panel>;
  if (open === "login") return <ChildLogin enrollmentId={id} onChange={saved} />;
  if (open === "profile") return <ProfileSection enrollmentId={id} person={person} onSaved={saved} />;
  return <Overview enrollmentId={id} progress={progress.data} today={today} version={version} />;
}

function Subtitle({ person, entry }) {
  const { t } = useText();
  const username = entry?.username;
  return (
    <div className="flex items-center gap-3">
      <StatusAvatar name={person.displayName} review={entry?.review} size="lg" />
      <div className="grid min-w-0 gap-1 text-sm leading-relaxed text-muted-foreground">
        <p className="flex flex-wrap items-center gap-2">
          {username && <span className="font-mono break-all">@{username}</span>}
          {entry && username === null && <Badge variant="outline" className="border-late text-late">{t("filterNoLogin")}</Badge>}
          <span>{person.code}</span>
          <Badge variant="secondary" className="h-auto max-w-full shrink whitespace-normal">{t("eligibility")}</Badge>
        </p>
        {entry?.addedBy && <p>{t("addedBy", { name: entry.addedBy })}</p>}
      </div>
    </div>
  );
}

/** One participant, in sections kept after the # so Back and reload return to the same one. */
export function ParticipantDetail({ enrollmentId }) {
  const { t } = useText();
  const hash = useHash();
  const open = SECTIONS.some((s) => s.id === hash) ? hash : SECTIONS[0].id;
  const progress = useProgress(enrollmentId);
  const entry = useEntry(enrollmentId);
  const [version, setVersion] = useState(0);
  const saved = () => { setVersion((v) => v + 1); progress.reload(); entry.reload(); };
  if (progress.error?.code === "NOT_FOUND") return <NotFoundPage href={PARTICIPANTS} label={t("backToList")} />;
  const person = progress.data?.person;
  return (
    <>
      <PageHeader title={person?.displayName ?? t("participants")} back={{ href: PARTICIPANTS, label: t("backToList") }}>
        {person && <Subtitle person={person} entry={entry.data} />}
      </PageHeader>
      <Loaded from={progress}>{() => (
        <>
          <SectionTabs open={open} />
          <WithCycle>{({ today }) => <Section open={open} id={enrollmentId} progress={progress} today={today} saved={saved} version={version} />}</WithCycle>
        </>
      )}</Loaded>
    </>
  );
}

