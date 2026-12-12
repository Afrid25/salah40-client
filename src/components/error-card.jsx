"use client";

import { useEffect } from "react";
import { CircleAlert, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useText } from "@/lib/hooks";

/**
 * What a route segment shows when something inside it throws: a small card with a retry, so one
 * broken part never takes the whole app down. Details go to the console in development only.
 */
export function ErrorCard({ error, retry }) {
  const { t } = useText();
  useEffect(() => {
    if (process.env.NODE_ENV === "development") console.error(error);
  }, [error]);
  return (
    <div role="alert" className="mx-auto grid w-full max-w-md gap-3 rounded-xl border bg-card p-5 text-center leading-relaxed">
      <CircleAlert aria-hidden="true" className="mx-auto size-8 text-destructive" />
      <p className="font-semibold">{t("pageError")}</p>
      <p className="text-sm text-muted-foreground">{t("pageErrorHelp")}</p>
      <Button className="min-h-11" onClick={() => retry()}><RotateCw aria-hidden="true" />{t("retry")}</Button>
    </div>
  );
}
