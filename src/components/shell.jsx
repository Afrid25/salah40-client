"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { api, signOut } from "@/lib/api";
import { setLang, useText } from "@/lib/hooks";

export function Shell({ user, children }) {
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
    <div className="mx-auto grid min-h-full w-full max-w-2xl content-start gap-4 p-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xl font-bold leading-relaxed text-primary">{t("appName")}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">{t("tagline")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" lang={lang === "bn" ? "en" : "bn"} onClick={switchLang}>{t("otherLanguage")}</Button>
          {user && <Button variant="ghost" onClick={signOut}>{t("signOut")}</Button>}
        </div>
      </header>
      <main className="grid gap-4">{children}</main>
    </div>
  );
}
