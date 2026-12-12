"use client";

import Image from "next/image";
import { ChevronRight, LogOut, Monitor, Moon, Sun } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { Panel, Segmented } from "@/components/parts";
import { chooseLanguage } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { signOut } from "@/lib/api";
import { useText } from "@/lib/hooks";
import { setTheme, THEMES, useTheme } from "@/lib/theme";

const THEME_ICONS = { light: Sun, dark: Moon, system: Monitor };
const LANGUAGES = [{ value: "bn", label: "বাংলা" }, { value: "en", label: "English" }];

/** Whole letters, so a Bangla vowel sign is never cut from its consonant. */
export function initials(name) {
  const letters = new Intl.Segmenter("bn", { granularity: "grapheme" });
  const words = name.split(/[\s-]+/).filter(Boolean).slice(0, 2);
  return words.map((word) => [...letters.segment(word)][0].segment).join("").toUpperCase();
}

export function ProfileCard({ name, detail, badge }) {
  return (
    <Card>
      <CardContent className="grid justify-items-center gap-2 text-center">
        <span aria-hidden="true" className="grid size-20 place-items-center rounded-full bg-secondary text-2xl font-bold text-info">{initials(name)}</span>
        <h2 className="text-xl leading-relaxed font-bold break-words">{name}</h2>
        {detail && <p className="leading-relaxed text-muted-foreground">{detail}</p>}
        {badge && <Badge variant="secondary" className="h-auto shrink px-3 py-1 leading-relaxed whitespace-normal">{badge}</Badge>}
      </CardContent>
    </Card>
  );
}

export function ProfileLinks({ rows }) {
  const { t } = useText();
  return (
    <Card className="gap-0 py-0">
      <ul className="divide-y">
        {rows.map(({ href, icon: Icon, label }) => (
          <li key={href}>
            <a href={href} className="flex min-h-14 items-center gap-3 px-4 text-base leading-relaxed hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2">
              <Icon aria-hidden="true" className="size-5 text-info" />
              <span className="flex-1">{t(label)}</span>
              <ChevronRight aria-hidden="true" className="size-5 text-muted-foreground" />
            </a>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function SignOutButton() {
  const { t } = useText();
  return (
    <Button variant="outline" className="w-full border-active text-active hover:text-active" onClick={signOut}>
      <LogOut aria-hidden="true" />{t("signOut")}
    </Button>
  );
}

function AppInfo() {
  const { t } = useText();
  return (
    <Card>
      <CardContent className="grid justify-items-center gap-2 text-center text-sm leading-relaxed">
        <Image src="/brand/logo.png" alt="" width={512} height={512} unoptimized className="size-32 rounded-2xl" />
        <p className="text-lg leading-relaxed font-bold"><Wordmark /></p>
        <p className="text-muted-foreground">{t("tagline")}</p>
        <p className="text-muted-foreground">{t("version", { v: process.env.NEXT_PUBLIC_APP_VERSION })}</p>
      </CardContent>
    </Card>
  );
}

export function Settings({ user }) {
  const { t, lang } = useText();
  const theme = useTheme();
  return (
    <div className="grid gap-4">
      <Panel title={t("language")}>
        <Segmented label={t("language")} options={LANGUAGES} value={lang} onChange={(language) => chooseLanguage(language, user)} />
      </Panel>
      <Panel title={t("theme")}>
        <Segmented label={t("theme")} value={theme} onChange={setTheme}
          options={THEMES.map((value) => ({ value, label: t(`theme_${value}`), icon: THEME_ICONS[value] }))} />
      </Panel>
      <AppInfo />
    </div>
  );
}
