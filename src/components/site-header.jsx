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
  return <Button variant="glass" lang={other} className="px-3" onClick={() => chooseLanguage(other, user)}>{t("otherLanguage")}</Button>;
}

/**
 * The header of every screen: a floating, inset bar of dark glass. Only the bar is sticky; the org band above it and the connection
 * notice below it scroll away. `contents` lets the bar stick against the whole page, not just this element.
 * Nothing inside may be position:fixed (the phone's tab bar is rendered by Shell, outside), and nothing may blur or filter.
 */
export function SiteHeader({ user, homeHref = "/", nav, status, className, children }) {
  // A view needs a plain link: Next's own does not announce a changed hash.
  const HomeLink = homeHref.startsWith("#") ? "a" : Link;
  // The org band, when there is one, already clears a notch; without it the bar must.
  const gap = user ? "mt-2" : "mt-[calc(0.5rem+env(safe-area-inset-top))]";
  return (
    <header className="contents">
      {user && <OrgHeader />}
      <div className={cn("glass sticky top-[calc(0.5rem+env(safe-area-inset-top))] z-40 mx-2", gap)}>
        <div className={cn("edges mx-auto flex min-h-14 w-full items-center justify-between gap-2", className)}>
          <HomeLink href={homeHref} className="inline-flex min-h-11 items-center gap-2 rounded-lg text-xl leading-relaxed font-bold focus-visible:outline-2 focus-visible:outline-white">
            <LogoMark className="size-8" /><span><Wordmark isOnDark /></span>
          </HomeLink>
          {nav}
          <div className="flex items-center gap-1"><LanguageSwitch user={user} />{children}</div>
        </div>
      </div>
      {status}
    </header>
  );
}
