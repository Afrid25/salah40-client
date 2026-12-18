"use client";

import Image from "next/image";
import { useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

/** The name, with its two digits in the logo's colours (lighter ones on dark glass, where the logo's blue is 2.8:1). It reads as one word to a screen reader. */
export function Wordmark({ isOnDark = false }) {
  const { t } = useText();
  const [zero, four, ...name] = [...t("appName")].reverse();
  return <>{name.reverse().join("")}<span className={isOnDark ? "text-brand-sky" : "text-brand-blue"}>{four}</span><span className={isOnDark ? "text-brand-orange-soft" : "text-brand-orange"}>{zero}</span></>;
}

export function LogoMark({ className }) {
  return <Image src="/brand/mark.png" alt="" width={256} height={256} unoptimized className={cn("size-9 rounded-lg", className)} />;
}
