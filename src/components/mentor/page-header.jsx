"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Empty } from "@/components/parts";
import { buttonVariants } from "@/components/ui/button";
import { useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const BACK_LINK = "inline-flex min-h-11 items-center gap-2 self-start rounded-lg pr-2 text-sm font-medium text-info hover:underline focus-visible:outline-2";

/** The one visible h1 of a mentor's page, with an optional way back and a main action. */
export function PageHeader({ title, help, back, action, children }) {
  return (
    <header className="grid gap-3 sm:flex sm:items-start sm:justify-between">
      <div className="grid min-w-0 gap-1">
        {back && <Link href={back.href} className={BACK_LINK}><ArrowLeft aria-hidden="true" className="size-5" />{back.label}</Link>}
        <h1 className="text-2xl leading-relaxed font-bold break-words">{title}</h1>
        {help && <p className="leading-relaxed text-muted-foreground">{help}</p>}
        {children}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}

/** For an id that does not exist or is not enrolled. Any active mentor sees every enrolled child. */
export function NotFoundPage({ href, label }) {
  const { t } = useText();
  return (
    <>
      <PageHeader title={t("notFoundTitle")} back={{ href, label }} />
      <Empty>{t("notFoundHelp")}</Empty>
      <Link href={href} className={cn(buttonVariants({ variant: "outline" }), "min-h-11 justify-self-center")}>{label}</Link>
    </>
  );
}
