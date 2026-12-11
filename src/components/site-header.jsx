"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { setLang, useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

/** Remembers the choice on the server too, for people who are signed in. */
export function LanguageSwitch({ user }) {
  const { lang, t } = useText();
  const other = lang === "bn" ? "en" : "bn";
  function switchLang() {
    setLang(other);
    if (user) api.patch("/legacy-auth/language", { language: other }).catch(() => {});
  }
  return <Button variant="ghost" lang={other} className="px-3" onClick={switchLang}>{t("otherLanguage")}</Button>;
}

/** The sticky bar on every screen. No blur: that would trap the fixed tab bar inside it. */
export function SiteHeader({ nav, className, children }) {
  const { t } = useText();
  return (
    <header className="sticky top-0 z-40 border-b bg-card pt-[env(safe-area-inset-top)]">
      <div className={cn("edges mx-auto flex min-h-14 w-full items-center justify-between gap-2", className)}>
        <Link href="/" className="inline-flex min-h-11 items-center rounded-lg text-lg leading-relaxed font-bold text-primary focus-visible:outline-2">
          {t("appName")}
        </Link>
        {nav}
        <div className="flex items-center gap-1">{children}</div>
      </div>
    </header>
  );
}
