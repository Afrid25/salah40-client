"use client";

import { useEffect } from "react";
import { AdminNav, AppNav, AppTabBar } from "@/components/app-nav";
import { ConnectionBar } from "@/components/connection-bar";
import { PublicFooter } from "@/components/public-footer";
import { SiteHeader } from "@/components/site-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { signOut } from "@/lib/api";
import { useText } from "@/lib/hooks";
import { useRailCollapsed } from "@/lib/rail";
import { useDeviceTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

const NO_VIEWS = [];

function mainClass({ isPublic, isAdmin, hasViews }) {
  if (isPublic) return "flex-1";
  return cn(
    "edges mx-auto grid w-full min-w-0 flex-1 content-start gap-4 py-4",
    isAdmin && hasViews ? "max-w-5xl" : "max-w-2xl",
    hasViews && "pb-[calc(6rem+env(safe-area-inset-bottom))] topnav:py-8",
  );
}

/**
 * `isPublic` is the visitor's page, which has its own heading, a sign-in form to jump to and a
 * footer. `views` are the signed-in person's screens, of which `view` is open. A view with an
 * `href` is a route of its own; `hasOwnHeading` says the page shows its own h1.
 */
export function Shell({ user, isPublic = false, views = NO_VIEWS, view, hasOwnHeading = false, children }) {
  const { t } = useText();
  useDeviceTheme();
  const isRailCollapsed = useRailCollapsed();
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  const hasViews = views.length > 0;
  const isAdmin = user?.role === "ADMIN";
  return (
    <div className={cn("flex min-h-dvh flex-col", isAdmin && hasViews && [isRailCollapsed ? "topnav:ps-24" : "topnav:ps-71"])}>
      <SiteHeader
        user={user}
        homeHref={hasViews ? views[0].href ?? `#${views[0].id}` : "/"}
        nav={hasViews && !isAdmin && <AppNav views={views} view={view} />}
        status={user && <ConnectionBar isMentor={user.role === "MENTOR"} />}
        className={isAdmin ? "max-w-none" : "max-w-6xl"}
      >
        {isPublic && <a href="#sign-in" className={buttonVariants()}>{t("signIn")}</a>}
        {user && !hasViews && <Button variant="ghost" className="px-3" onClick={signOut}>{t("signOut")}</Button>}
      </SiteHeader>
      <div className="flex flex-1">
        {hasViews && isAdmin && <AdminNav views={views} view={view} user={user} />}
        {hasViews && !isAdmin && <AppTabBar views={views} view={view} />}
        <main className={mainClass({ isPublic, isAdmin, hasViews })}>
          {!isPublic && !hasOwnHeading && <h1 className="sr-only">{t(view?.label ?? "appName")}</h1>}
          {children}
        </main>
      </div>
      {isPublic && <PublicFooter />}
    </div>
  );
}
