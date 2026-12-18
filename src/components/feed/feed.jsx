"use client";

import Link from "next/link";
import { UserPlus } from "lucide-react";
import { FundsCard } from "@/components/feed/funds-card";
import { Notices } from "@/components/feed/notices";
import { WeeklyReportsCard } from "@/components/feed/weekly-reports-card";
import { TodayCounts } from "@/components/feed/today-counts";
import { buttonVariants } from "@/components/ui/button";
import { useText } from "@/lib/hooks";
import { ADD } from "@/lib/mentor-routes";
import { cn } from "@/lib/utils";

/**
 * The home feed, in order: add someone (mentors; an Admin has quick actions of their own), today's counts, notices, fund totals. Everyone sees the totals;
 * who gave what, and the report, are staff only: the server refuses a child both.
 */
export function Feed({ role }) {
  const { t } = useText();
  const isStaff = role === "MENTOR" || role === "ADMIN";
  return (
    <>
      {role === "MENTOR" && (
        <Link href={ADD} className={cn(buttonVariants({ size: "lg" }), "min-h-16 w-full text-lg font-bold")}>
          <UserPlus aria-hidden="true" className="size-6" />{t("addParticipantBig")}
        </Link>
      )}
      <TodayCounts />
      <Notices />
      <FundsCard canReport={isStaff} />
      {role === "MENTOR" && <WeeklyReportsCard />}
    </>
  );
}
