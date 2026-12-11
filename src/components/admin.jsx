"use client";

import { CalendarRange, ChevronRight, Flag, ShieldCheck, Trophy, UserPlus, Users } from "lucide-react";
import { Campaign, Results } from "@/components/admin-campaign";
import { AuditLog, Reviews, SpotCheck } from "@/components/admin-oversight";
import { AdminPeople } from "@/components/admin-people";
import { Mentors } from "@/components/mentors";
import { MosqueScene } from "@/components/mosque-scene";
import { Loaded } from "@/components/parts";
import { useCycles } from "@/components/participants";
import { Settings, SignOutButton } from "@/components/profile";
import { ReplaceAuthenticator } from "@/components/recovery";
import { api } from "@/lib/api";
import { cycleDay } from "@/lib/dates";
import { useLoad, useText } from "@/lib/hooks";

const REVIEW_LIMIT = 100;
const runningCycle = (cycles) => cycles.find((c) => c.state === "ACTIVE");

async function loadFigures(cycle) {
  const [people, mentors, reviews] = await Promise.all([
    cycle ? api.page(`/enrollments?cycleId=${cycle._id}&limit=1`) : { meta: { total: 0 } },
    api.page("/admin/mentors?limit=1"),
    api.get(`/admin/reviews?limit=${REVIEW_LIMIT}`),
  ]);
  return { people: people.meta.total, mentors: mentors.meta.total, reviews: reviews.length };
}

function Banner({ cycle, today }) {
  const { t } = useText();
  const progress = cycle && cycleDay(cycle, today);
  return (
    <section className="relative isolate flex min-h-36 items-center overflow-hidden rounded-2xl p-5 ring-1 ring-foreground/10">
      <MosqueScene variant="card" className="-z-10" />
      <div className="w-1/2 leading-relaxed">
        <h2 className="text-sm leading-relaxed">{t("activeCycle")}</h2>
        <p className="text-lg font-bold">{cycle ? t("cycle", { n: cycle.number }) : t("noCampaign")}</p>
        {progress && <p className="text-sm font-medium">{t("campaignDay", { n: progress.day, total: progress.total })}</p>}
      </div>
    </section>
  );
}

function StatCard({ href, icon: Icon, label, value }) {
  return (
    <a href={href} className="grid gap-1 rounded-xl bg-card p-3 shadow-xs sm:p-4 ring-1 ring-foreground/10 hover:ring-info focus-visible:outline-2">
      <Icon aria-hidden="true" className="size-5 text-info" />
      <span className="text-3xl leading-normal font-bold">{value}</span>
      <span className="text-sm leading-relaxed text-muted-foreground">{label}</span>
    </a>
  );
}

function QuickAction({ href, icon: Icon, label }) {
  return (
    <a href={href} className="flex min-h-14 items-center gap-3 rounded-xl border bg-card px-4 leading-relaxed font-medium hover:border-info focus-visible:outline-2">
      <Icon aria-hidden="true" className="size-5 text-info" />
      <span className="flex-1">{label}</span>
      <ChevronRight aria-hidden="true" className="size-5 text-muted-foreground" />
    </a>
  );
}

function Overview({ data: { cycles, series, today } }) {
  const { t, num } = useText();
  const cycle = runningCycle(cycles);
  const figures = useLoad("figures", () => loadFigures(cycle));
  return (
    <>
      <Banner cycle={cycle} today={today} />
      <Loaded from={figures}>{({ people, mentors, reviews }) => (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(6.5rem,1fr))] gap-3">
          <StatCard href="#people" icon={Users} label={t("participants")} value={num(people)} />
          <StatCard href="#mentors" icon={ShieldCheck} label={t("mentors")} value={num(mentors)} />
          <StatCard href="#reviews" icon={Flag} label={t("flagged")} value={`${num(reviews)}${reviews === REVIEW_LIMIT ? "+" : ""}`} />
        </div>
      )}</Loaded>
      <h2 className="text-lg leading-relaxed font-semibold">{t("quickActions")}</h2>
      <div className="grid gap-3 md:grid-cols-3">
        <QuickAction href="#mentors" icon={UserPlus} label={t("authorizeMentor")} />
        <QuickAction href="#campaign" icon={CalendarRange} label={t(series ? "manageCampaign" : "startSeries")} />
        <QuickAction href="#results" icon={Trophy} label={t("ranking")} />
      </div>
    </>
  );
}

function AdminSettings({ user, onReload }) {
  return (
    <>
      <Settings user={user} />
      <ReplaceAuthenticator onDone={onReload} />
      <SignOutButton />
    </>
  );
}

export function AdminHome({ user, view, onReload }) {
  const cycles = useCycles();
  if (view === "mentors") return <Mentors />;
  if (view === "reviews") return <Reviews />;
  if (view === "audit") return <AuditLog />;
  if (view === "settings") return <AdminSettings user={user} onReload={onReload} />;
  return (
    <Loaded from={cycles}>{(data) => {
      if (view === "people") return <AdminPeople cycles={data.cycles} today={data.today} />;
      if (view === "campaign") return <Campaign cycles={cycles} />;
      if (view === "results") return <Results cycles={cycles} />;
      if (view === "spot") return <SpotCheck cycle={runningCycle(data.cycles) ?? data.cycles[0]} />;
      return <Overview data={data} />;
    }}</Loaded>
  );
}
