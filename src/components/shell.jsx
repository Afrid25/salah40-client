"use client";

import { useEffect } from "react";
import { LanguageSwitch, SiteHeader } from "@/components/site-header";
import { PublicFooter } from "@/components/public-footer";
import { Button, buttonVariants } from "@/components/ui/button";
import { signOut } from "@/lib/api";
import { useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

/** `isPublic` is the visitor's page, which has its own heading, a sign-in form to jump to and a footer. */
export function Shell({ user, isPublic = false, children }) {
  const { t } = useText();
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader className={isPublic ? "max-w-6xl" : "max-w-2xl"}>
        <LanguageSwitch user={user} />
        {isPublic && <a href="#sign-in" className={buttonVariants()}>{t("signIn")}</a>}
        {user && <Button variant="ghost" className="px-3" onClick={signOut}>{t("signOut")}</Button>}
      </SiteHeader>
      <main className={cn("edges mx-auto grid w-full flex-1 content-start gap-4 py-4", isPublic ? "max-w-6xl md:py-8" : "max-w-2xl")}>
        {!isPublic && <h1 className="sr-only">{t("appName")}</h1>}
        {children}
      </main>
      {isPublic && <PublicFooter />}
    </div>
  );
}
