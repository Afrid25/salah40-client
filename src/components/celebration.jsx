"use client";

import { useEffect } from "react";
import { CircleCheckBig, House } from "lucide-react";
import { MosqueIcon } from "@/components/brand-icons";
import { Confetti } from "@/components/confetti";
import { PRAYER_ICONS } from "@/components/prayer-states";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useText } from "@/lib/hooks";

const SHOW_MS = 3000;

/**
 * Shown after a prayer is saved. `saved` is { name, prayer, location, isVerified, isAllFiveMosque }.
 * The dialog holds focus and Esc closes it; it closes by itself after three seconds.
 */
export function Celebration({ saved, close }) {
  const { t } = useText();
  useEffect(() => {
    const timer = setTimeout(close, SHOW_MS);
    return () => clearTimeout(timer);
  }, [close]);
  const PrayerIcon = PRAYER_ICONS[saved.prayer];
  const PlaceIcon = saved.location === "HOME" ? House : MosqueIcon;
  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent showCloseButton={false} className="max-w-sm justify-items-center gap-3 text-center">
        <CircleCheckBig aria-hidden="true" className="size-16 text-success" />
        <DialogTitle className="text-lg leading-relaxed">{t("savedTitle")}</DialogTitle>
        <DialogDescription render={<div />} className="grid justify-items-center gap-2 text-base leading-relaxed text-foreground">
          <span className="font-semibold break-words">{saved.name}</span>
          <span className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span className="flex items-center gap-1.5"><PrayerIcon aria-hidden="true" className="size-5 text-info" />{t(saved.prayer)}</span>
            <span className="flex items-center gap-1.5"><PlaceIcon aria-hidden="true" className="size-5" />{t(saved.location === "HOME" ? "atHome" : "atMosque")}</span>
          </span>
          <span className={saved.isVerified ? "text-success" : "text-late"}>{t(saved.isVerified ? "savedVerified" : "savedWaiting")}</span>
          {saved.isAllFiveMosque && <span className="rounded-xl bg-accent/20 px-3 py-2 font-semibold">{t("allFiveMosque")}</span>}
        </DialogDescription>
        <Button className="w-full" onClick={close}>{t("okay")}</Button>
      </DialogContent>
      <Confetti />
    </Dialog>
  );
}
