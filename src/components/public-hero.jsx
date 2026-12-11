"use client";

import { CalendarCheck, UserCheck, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useText } from "@/lib/hooks";

// Names, so they are never translated.
const ORGANIZATION = "চিৎমরম মুসলিম পাড়া যুবসমাজ";
const PARENT_ORGANIZATION = "গাউসিয়া কমিটি বাংলাদেশ চিৎমরম ইউনিয়ন শাখা";

const FEATURES = [
  { icon: Users, label: "featureCongregation" },
  { icon: UserCheck, label: "featureVerified" },
  { icon: CalendarCheck, label: "featureStreak" },
];

function Organization() {
  return (
    <div lang="bn" className="grid justify-items-start gap-2">
      <Badge className="h-auto max-w-full shrink rounded-full bg-primary-foreground px-4 py-1 text-sm leading-relaxed font-semibold whitespace-normal text-primary sm:text-base">
        {ORGANIZATION}
      </Badge>
      <p className="text-sm leading-relaxed text-primary-foreground/85">{PARENT_ORGANIZATION}</p>
    </div>
  );
}

function Features() {
  const { t } = useText();
  return (
    <ul className="grid gap-3 border-t border-primary-foreground/20 pt-5 md:grid-cols-3 md:gap-5 lg:grid-cols-1 lg:gap-3">
      {FEATURES.map(({ icon: Icon, label }) => (
        <li key={label} className="flex items-center gap-3 md:items-start lg:items-center">
          <Icon aria-hidden="true" className="size-5 shrink-0 text-(--dawn) md:mt-1 lg:mt-0" />
          <span className="leading-relaxed font-medium">{t(label)}</span>
        </li>
      ))}
    </ul>
  );
}

/** What a visitor sees before signing in. It knows nothing about sign-in itself. */
export function PublicHero() {
  const { t } = useText();
  return (
    <section className="grid content-center gap-5 rounded-3xl bg-primary p-6 text-primary-foreground sm:p-8 lg:gap-6 lg:p-12">
      <Organization />
      <div>
        <h1 className="text-5xl leading-relaxed font-bold lg:text-6xl lg:leading-relaxed">{t("appName")}</h1>
        <p className="text-xl leading-relaxed font-semibold text-(--dawn) lg:text-2xl lg:leading-relaxed">{t("tagline")}</p>
      </div>
      <p className="max-w-prose leading-relaxed text-pretty text-primary-foreground/90 lg:text-lg lg:leading-relaxed">{t("heroIntro")}</p>
      <Features />
    </section>
  );
}
