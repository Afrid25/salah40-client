"use client";

import { useEffect } from "react";
import { AppNav } from "@/components/app-nav";
import { LanguageSwitch, SiteHeader } from "@/components/site-header";
import { PublicFooter } from "@/components/public-footer";
import { Button, buttonVariants } from "@/components/ui/button";
import { signOut } from "@/lib/api";
import { useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const NO_TABS = [];

/** `isPublic` is the visitor's page, which has its own heading, a sign-in form to jump to and a footer. `tabs` are the signed-in person's screens. */
export function Shell({ user, isPublic = false, tabs = NO_TABS, view, children }) {
  const { t } = useText();
  const hasTabs = tabs.length > 0;
  const openTab = tabs.find((tab) => tab.id === view);
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader
        homeHref={hasTabs ? `#${tabs[0].id}` : "/"}
        nav={hasTabs && <AppNav tabs={tabs} view={view} />}
        className={isPublic || hasTabs ? "max-w-6xl" : "max-w-2xl"}
      >
        <LanguageSwitch user={user} />
        {isPublic && <a href="#sign-in" className={buttonVariants()}>{t("signIn")}</a>}
        {user && <Button variant="ghost" className="px-3" onClick={signOut}>{t("signOut")}</Button>}
      </SiteHeader>
      <main className={cn("edges mx-auto grid w-full flex-1 content-start gap-4 py-4", isPublic ? "max-w-6xl md:py-8" : "max-w-2xl", hasTabs && "pb-[calc(5.5rem+env(safe-area-inset-bottom))] topnav:py-8")}>
        {!isPublic && <h1 className="sr-only">{t(openTab?.label ?? "appName")}</h1>}
        {children}
      </main>
      {isPublic && <PublicFooter />}
    </div>
  );
}
