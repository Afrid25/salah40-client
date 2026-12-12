"use client";

import { CalendarPlus } from "lucide-react";
import { Empty } from "@/components/parts";
import { buttonVariants } from "@/components/ui/button";
import { useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

/** A fresh database: no campaign yet. A normal state, so it shows the next step, not an error. */
export function NoCampaignYet() {
  const { t } = useText();
  const action = (
    <a href="#campaign" className={cn(buttonVariants(), "min-h-11")}>
      <CalendarPlus aria-hidden="true" />{t("createFirstCampaign")}
    </a>
  );
  return <Empty action={action}>{t("noCampaignYet")}</Empty>;
}
