"use client";

import { CalendarCheck, UserCheck, Users } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { MosqueScene } from "@/components/mosque-scene";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useText } from "@/lib/hooks";
import { ORGANIZATION, PARENT_ORGANIZATION } from "@/lib/organization";

const FEATURES = [
  { icon: Users, title: "featureCongregation", help: "featureCongregationHelp" },
  { icon: UserCheck, title: "featureVerified", help: "featureVerifiedHelp" },
  { icon: CalendarCheck, title: "featureStreak", help: "featureStreakHelp" },
];

function Hero() {
  const { t } = useText();
  return (
    <section className="relative isolate flex min-h-[calc(92svh-3.5rem)] flex-col items-center justify-center gap-4 overflow-hidden px-6 pt-8 pb-68 text-center lg:min-h-160 lg:pb-80">
      <MosqueScene className="-z-10" />
      <div lang="bn" className="grid justify-items-center gap-1.5">
        <Badge className="h-auto max-w-full shrink rounded-full bg-card px-4 py-1 text-sm leading-relaxed font-semibold whitespace-normal text-card-foreground shadow-xs">
          {ORGANIZATION}
        </Badge>
        <p className="text-sm leading-relaxed text-foreground/85">{PARENT_ORGANIZATION}</p>
      </div>
      <div>
        <h1 className="text-6xl leading-normal font-extrabold lg:text-7xl lg:leading-normal"><Wordmark /></h1>
        <p className="text-lg leading-relaxed font-semibold lg:text-xl">{t("tagline")}</p>
      </div>
      <p className="max-w-sm text-xl leading-relaxed font-medium lg:text-2xl lg:leading-relaxed">{t("motto")}</p>
    </section>
  );
}

function FeatureCard({ icon: Icon, title, help }) {
  const { t } = useText();
  return (
    <Card>
      <CardContent className="flex items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-secondary text-info">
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
    <>
      <div className="lg:grid lg:grid-cols-[3fr_2fr]">
        <Hero />
        <section id="sign-in" aria-label={t("signIn")} className="edges grid scroll-mt-14 content-center py-8">
          <div className="mx-auto w-full max-w-md">{children}</div>
        </section>
      </div>
      <div className="edges mx-auto grid max-w-6xl gap-4 py-8 md:grid-cols-3">
        {FEATURES.map((feature) => <FeatureCard key={feature.title} {...feature} />)}
      </div>
    </>
  );
}
