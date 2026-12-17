"use client";

import { Pin } from "lucide-react";
import { Loaded, Panel } from "@/components/parts";
import { api } from "@/lib/api";
import { useLoad, useText } from "@/lib/hooks";

/** One notice. Plain text only: React shows it as text, and line breaks are kept by CSS, never by HTML. */
export function NoticeItem({ notice }) {
  const { t, day } = useText();
  return (
    <article className="grid gap-1 rounded-xl border bg-card p-3">
      <h3 className="flex items-center gap-2 leading-relaxed font-semibold break-words">
        {notice.isPinned && <Pin aria-label={t("pinned")} className="size-4 shrink-0 text-accent-foreground" />}{notice.title}
      </h3>
      <p className="leading-relaxed break-words whitespace-pre-line">{notice.body}</p>
      {notice.expiresOn && <p className="text-xs text-muted-foreground">{t("noticeUntil", { date: day(notice.expiresOn) })}</p>}
    </article>
  );
}

/** What the Admin has posted, for every signed-in person. */
export function Notices() {
  const { t } = useText();
  const notices = useLoad("notices", () => api.get("/feed/notices"));
  return (
    <Panel title={t("notices")}>
      <Loaded from={notices} empty={t("noNotices")}>{(list) => <div className="grid gap-2">{list.map((n) => <NoticeItem key={n._id} notice={n} />)}</div>}</Loaded>
    </Panel>
  );
}
