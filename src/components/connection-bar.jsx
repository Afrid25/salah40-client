"use client";

import { CloudOff, Hourglass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useIsOffline, useIsSlow } from "@/lib/connection";
import { useText } from "@/lib/hooks";
import { dismissFailures, syncQueue, useQueue } from "@/lib/offline-queue";

const BAR = "edges mx-auto flex w-full max-w-6xl items-center justify-between gap-3 py-2 text-sm leading-relaxed";

/**
 * What a signed-in person should know about the connection, under the header: no internet, a slow server,
 * and attendance waiting to be sent. A mentor's bar also sends that attendance (when back online, on return
 * to the app, and every 30 seconds). A slow server is never called "no internet".
 */
export function ConnectionBar({ isMentor }) {
  const { t, err } = useText();
  const isOffline = useIsOffline();
  const isSlow = useIsSlow();
  const { items, failures, isSyncing } = useQueue({ isKeeper: isMentor });
  const notice = isOffline ? { text: t("offlineNow"), Icon: CloudOff } : isSlow ? { text: t("slowServer"), Icon: Hourglass } : null;
  if (!notice && items.length === 0 && failures.length === 0) return null;
  return (
    <div className="border-t bg-late/15 text-foreground" role="status">
      {notice && <p className={BAR}><span className="flex items-center gap-2"><notice.Icon aria-hidden="true" className="size-4 shrink-0" />{notice.text}</span></p>}
      {items.length > 0 && (
        <div className={BAR}>
          <span>{t("queueCount", { n: items.length })}</span>
          <Button variant="outline" className="min-h-11" disabled={isSyncing || isOffline} onClick={syncQueue}>{t("sendNow")}</Button>
        </div>
      )}
      {failures.length > 0 && (
        <div className={`${BAR} text-destructive`} role="alert">
          <span>{failures.map((f) => t("sendFailed", { name: f.name, prayer: t(f.prayer), reason: err({ code: f.code }) })).join(" ")}</span>
          <Button variant="outline" className="min-h-11" onClick={dismissFailures}>{t("dismiss")}</Button>
        </div>
      )}
    </div>
  );
}
