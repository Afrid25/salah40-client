"use client";

import Link from "next/link";
import { CircleCheck, UserPlus } from "lucide-react";
import { UsernameCopy } from "@/components/child-login";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useText } from "@/lib/hooks";
import { participantPath } from "@/lib/mentor-routes";

/** Who was added and, once only, their username. The password is never shown again. */
export function AddSuccess({ result, onAnother, headingRef }) {
  const { t } = useText();
  return (
    <Card className="border-success/40">
      <CardContent className="grid gap-4">
        <div className="flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-success/10 text-success"><CircleCheck aria-hidden="true" className="size-7" /></span>
          <div className="min-w-0">
            <h2 ref={headingRef} tabIndex={-1} className="text-lg leading-relaxed font-semibold focus-visible:outline-2">{t("addedTitle")}</h2>
            <p className="leading-relaxed font-medium break-words">{result.name}</p>
          </div>
        </div>
        {result.username ? (
          <>
            <UsernameCopy username={result.username} />
            <p className="text-sm leading-relaxed text-muted-foreground">{t("passwordOnce")}</p>
          </>
        ) : <p className="leading-relaxed text-muted-foreground">{t("addedNoLogin")}</p>}
        <div className="grid gap-2 sm:grid-cols-2">
          <Button variant="outline" onClick={onAnother}><UserPlus aria-hidden="true" />{t("addAnother")}</Button>
          <Link href={participantPath(result.enrollmentId)} className={buttonVariants()}>{t("viewDetails")}</Link>
        </div>
      </CardContent>
    </Card>
  );
}
