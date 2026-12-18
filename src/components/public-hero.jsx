"use client";

import { CalendarCheck, LogIn, UserCheck, Users } from "lucide-react";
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
    <section className="relative isolate flex flex-col items-center justify-center gap-4 overflow-hidden px-6 pt-8 pb-[calc(var(--scene-h)+1rem)] text-center [--scene-h:clamp(8rem,22svh,16rem)] lg:min-h-160 lg:pb-[calc(var(--scene-h)+1rem)] lg:[--scene-h:19rem]">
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
      <a href="#sign-in" className="glass-strong dark inline-flex min-h-12 items-center gap-2 px-8 font-semibold hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-sky lg:hidden">
        <LogIn aria-hidden="true" className="size-5" />{t("signIn")}
      </a>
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
