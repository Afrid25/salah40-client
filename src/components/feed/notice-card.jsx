"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Megaphone, Pin } from "lucide-react";
import { useText } from "@/lib/hooks";
import { timeAgo } from "@/lib/dates";
import { cn } from "@/lib/utils";

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-sky";
const BADGE = "inline-flex items-center gap-1 rounded-full bg-brand-orange px-2 text-caption leading-6 font-bold text-glass-ink";

/** The sliding gradient around the top notice. Still under reduced motion (see globals.css). */
function GlowFrame({ children }) {
  return (
    <div className="relative overflow-hidden rounded-[calc(var(--radius-card)+0.125rem)] p-0.5">
      <span aria-hidden="true" className="glow-sweep absolute inset-y-0 start-0" />
      <div className="relative">{children}</div>
    </div>
  );
}

/** Whether the body is cut off by its 2-line limit, kept up to date as the width changes. */
function useIsCut(ref, isOpen, body) {
  const [isCut, setCut] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || isOpen) return;
    const observer = new ResizeObserver(() => setCut(el.scrollHeight > el.clientHeight + 1));
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, isOpen, body]);
  return isCut;
}

/**
 * One notice, for the feed, the Admin's list and the editor's preview. Plain text only: React shows it as text,
 * and line breaks are kept by CSS, never by HTML. `now` comes from the caller so every card agrees on the time.
 */
export function NoticeCard({ notice, now, isNew = false, isHero = false }) {
  const { t, lang, day } = useText();
  const id = useId();
  const bodyRef = useRef(null);
  const [isOpen, setOpen] = useState(false);
  const isCut = useIsCut(bodyRef, isOpen, notice.body);

  const card = (
    <article aria-labelledby={`${id}-title`} className="notice-card glass-strong relative grid gap-1 overflow-hidden p-4 ps-5">
      <span aria-hidden="true" className="absolute inset-y-0 start-0 w-[3px] bg-brand-sky" />
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-sky/20 text-brand-sky">
          <Megaphone className="size-5" />
        </span>
        <div className="grid min-w-0 flex-1 gap-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {isNew && <span className={BADGE}>{t("noticeNew")}</span>}
            {notice.isPinned && <span className={BADGE}><Pin aria-hidden="true" className="size-3" />{t("pinned")}</span>}
            <time dateTime={notice.createdAt} className="text-caption leading-relaxed text-glass-muted">{timeAgo(lang, notice.createdAt, now)}</time>
          </div>
          <h3 id={`${id}-title`} className="text-base leading-relaxed font-bold break-words text-white">{notice.title}</h3>
          <p ref={bodyRef} className={cn("leading-relaxed break-words whitespace-pre-line text-glass-fg", !isOpen && "line-clamp-2")}>{notice.body}</p>
          {(isCut || isOpen) && (
            <button type="button" aria-expanded={isOpen} onClick={() => setOpen(!isOpen)} className={cn("min-h-11 justify-self-start rounded-md pe-2 font-semibold text-brand-sky underline underline-offset-4", FOCUS)}>
              {t(isOpen ? "readLess" : "readMore")}
            </button>
          )}
          {notice.expiresOn && <p className="text-caption text-glass-muted">{t("noticeUntil", { date: day(notice.expiresOn) })}</p>}
        </div>
      </div>
    </article>
  );
  return isHero ? <GlowFrame>{card}</GlowFrame> : card;
}
