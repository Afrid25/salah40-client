"use client";

import { useEffect } from "react";
import { PublicFooter } from "@/components/public-footer";
import { Button } from "@/components/ui/button";
import { api, signOut } from "@/lib/api";
import { setLang, useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

/** `isPublic` is the visitor's page: wider, and the hero shows the app name instead of the header. */
export function Shell({ user, isPublic = false, children }) {
  const { lang, t } = useText();
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  function switchLang() {
    const language = lang === "bn" ? "en" : "bn";
    setLang(language);
    if (user) api.patch("/legacy-auth/language", { language }).catch(() => {});
  }
  return (
    <div className={cn("mx-auto grid w-full gap-4 p-4", isPublic ? "min-h-dvh max-w-6xl grid-rows-[auto_1fr_auto]" : "min-h-full max-w-2xl content-start")}>
      <header className={cn("flex flex-wrap items-center gap-2", isPublic ? "justify-end" : "justify-between")}>
        {!isPublic && <div>
          <p className="text-xl font-bold leading-relaxed text-primary">{t("appName")}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">{t("tagline")}</p>
        </div>}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" lang={lang === "bn" ? "en" : "bn"} onClick={switchLang}>{t("otherLanguage")}</Button>
          {user && <Button variant="ghost" onClick={signOut}>{t("signOut")}</Button>}
        </div>
      </header>
      <main className={cn("grid gap-4", isPublic && "content-start lg:content-center")}>{children}</main>
      {isPublic && <PublicFooter />}
    </div>
  );
}
