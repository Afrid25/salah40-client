"use client";

import Link from "next/link";
import { LogoMark, Wordmark } from "@/components/brand";
import { OrgHeader } from "@/components/org-header";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { setLang, useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

/** Remembers the choice on the server too, for people who are signed in. */
export function chooseLanguage(language, user) {
  setLang(language);
  if (user) api.patch("/me/language", { language }).catch(() => {});
}

function LanguageSwitch({ user }) {
  const { lang, t } = useText();
  const other = lang === "bn" ? "en" : "bn";
  return <Button variant="ghost" lang={other} className="px-3" onClick={() => chooseLanguage(other, user)}>{t("otherLanguage")}</Button>;
}

/**
 * The header of every screen. Only the 56px bar is sticky; the org band above it and the connection notice below it scroll away.
 * `contents` lets the bar stick against the whole page, not just this element. No blur: that would trap the fixed tab bar inside it.
 */
export function SiteHeader({ user, homeHref = "/", nav, status, className, children }) {
  // A view needs a plain link: Next's own does not announce a changed hash.
  const HomeLink = homeHref.startsWith("#") ? "a" : Link;
  return (
    <header className="contents">
      {user && <OrgHeader />}
      <div className="sticky top-0 z-40 rounded-b-2xl border-b bg-card pt-[env(safe-area-inset-top)]">
        <div className={cn("edges mx-auto flex min-h-14 w-full items-center justify-between gap-2", className)}>
          <HomeLink href={homeHref} className="inline-flex min-h-11 items-center gap-2 rounded-lg text-lg leading-relaxed font-bold focus-visible:outline-2">
            <LogoMark className="size-8" /><span><Wordmark /></span>
          </HomeLink>
          {nav}
          <div className="flex items-center gap-1"><LanguageSwitch user={user} />{children}</div>
        </div>
      </div>
      {status}
    </header>
  );
}
