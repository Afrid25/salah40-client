"use client";

import { CalendarCheck, UserCheck, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useText } from "@/lib/hooks";
import { ORGANIZATION, PARENT_ORGANIZATION } from "@/lib/organization";

const FEATURES = [
  { icon: Users, title: "featureCongregation", help: "featureCongregationHelp" },
  { icon: UserCheck, title: "featureVerified", help: "featureVerifiedHelp" },
  { icon: CalendarCheck, title: "featureStreak", help: "featureStreakHelp" },
];

function HeroText() {
  const { t } = useText();
  return (
    <div className="hero grid content-center gap-4 p-6 sm:p-8 lg:gap-8 lg:p-14">
      <div lang="bn" className="grid justify-items-start gap-1.5">
        <Badge className="h-auto max-w-full shrink rounded-full bg-accent px-3.5 py-0.5 text-sm leading-relaxed font-semibold whitespace-normal text-accent-foreground">
          {ORGANIZATION}
        </Badge>
        <p className="text-sm leading-relaxed text-brand-foreground/85">{PARENT_ORGANIZATION}</p>
      </div>
      <div>
        <h1 className="text-4xl leading-normal font-bold sm:text-5xl sm:leading-normal lg:text-6xl lg:leading-normal">{t("appName")}</h1>
        <p className="text-lg leading-relaxed font-semibold sm:text-xl lg:text-2xl lg:leading-relaxed">{t("tagline")}</p>
      </div>
      <p className="max-w-prose leading-relaxed text-pretty text-brand-foreground/85 lg:text-lg lg:leading-relaxed">{t("heroIntro")}</p>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, help }) {
  const { t } = useText();
  return (
    <Card>
      <CardContent className="flex items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <div className="grid gap-1">
          <h2 className="text-base leading-relaxed font-semibold">{t(title)}</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{t(help)}</p>
        </div>
      </CardContent>
    </Card>
  );
}

/** What a visitor sees before signing in. `children` is the sign-in form, which this knows nothing about. */
export function PublicHome({ children }) {
  const { t } = useText();
  return (
    <div className="grid gap-6 lg:gap-8">
      <Card className="gap-0 py-0 lg:grid lg:grid-cols-[3fr_2fr]">
        <HeroText />
        {/* The form brings its own card; here it sits flat in this one. */}
        <section id="sign-in" aria-label={t("signIn")} className="grid content-center sm:p-4 lg:p-8 [&_[data-slot=card]]:bg-transparent [&_[data-slot=card]]:shadow-none [&_[data-slot=card]]:ring-0">
          {children}
        </section>
      </Card>
      <div className="grid gap-4 md:grid-cols-3">
        {FEATURES.map((feature) => <FeatureCard key={feature.title} {...feature} />)}
      </div>
    </div>
  );
}
