"use client";

import { useEffect, useId, useState } from "react";
import { Loaded } from "@/components/parts";
import { NoticesSkeleton } from "@/components/feed/feed-skeletons";
import { NoticeCard } from "@/components/feed/notice-card";
import { api } from "@/lib/api";
import { DAY_MS } from "@/lib/dates";
import { useLoad, useText } from "@/lib/hooks";
import { markSeen, readSeen } from "@/lib/notice-seen";
import { cn } from "@/lib/utils";

/** Older notices: a row that snaps on a phone, with the next card peeking in; a grid from tablet up. */
function NoticeCarousel({ items, now }) {
  const { t } = useText();
  const [active, setActive] = useState(0);
  const isAlone = items.length === 1;

  function onScroll(event) {
    const row = event.currentTarget;
    const first = row.firstElementChild;
    if (!first) return;
    const step = first.getBoundingClientRect().width + parseFloat(getComputedStyle(row).columnGap || "0");
    setActive(Math.min(items.length - 1, Math.round(Math.abs(row.scrollLeft) / step)));
  }

  return (
    <div className="min-w-0" role="region" aria-roledescription="carousel" aria-label={t("notices")}>
      <ul onScroll={onScroll} className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 py-4 -my-4 [scroll-padding-inline:1rem] [scrollbar-width:none] md:mx-0 md:my-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
        {items.map((n) => (
          <li key={n._id} className={cn("shrink-0 snap-start md:w-auto", isAlone ? "w-full" : "w-[85%]")}><NoticeCard notice={n} now={now} /></li>
        ))}
      </ul>
      {!isAlone && (
        <div aria-hidden="true" className="mt-2 flex justify-center gap-1.5 md:hidden">
          {items.map((n, i) => <span key={n._id} className={cn("h-2 rounded-full transition-[width,background-color] duration-200 motion-reduce:transition-none", i === active ? "w-5 bg-brand-sky" : "w-2 bg-foreground/30")} />)}
        </div>
      )}
    </div>
  );
}

/** The top notice (the server sends pinned first, then newest) as a hero, then the rest. */
function NoticeFeed({ list }) {
  const [now] = useState(() => Date.now());
  const [seenBefore] = useState(readSeen);
  const [hero, ...rest] = list;
  const isNew = !seenBefore.has(hero._id) || now - Date.parse(hero.createdAt) < DAY_MS;
  useEffect(() => markSeen([hero._id]), [hero._id]);
  return (
    <>
      <NoticeCard notice={hero} now={now} isNew={isNew} isHero />
      {rest.length > 0 && <NoticeCarousel items={rest} now={now} />}
    </>
  );
}

/** What the Admin has posted, for every signed-in person. */
export function Notices() {
  const { t } = useText();
  const id = useId();
  const notices = useLoad("notices", () => api.get("/feed/notices"));
  const isEmpty = Array.isArray(notices.data) && notices.data.length === 0;
  return (
    <section aria-labelledby={id} className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <h2 id={id} className="text-lg leading-relaxed font-semibold">{t("notices")}</h2>
      {isEmpty ? (
        <div className="grid gap-1 rounded-2xl border border-dashed p-5 text-center">
          <p className="leading-relaxed font-semibold">{t("noNotices")}</p>
          <p className="leading-relaxed text-muted-foreground">{t("noNoticesHint")}</p>
        </div>
      ) : (
        <Loaded from={notices} loading={<NoticesSkeleton />}>{(list) => <NoticeFeed list={list} />}</Loaded>
      )}
    </section>
  );
}
