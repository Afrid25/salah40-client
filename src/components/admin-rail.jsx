"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronsLeft, ChevronsRight, Languages, LogOut, Search } from "lucide-react";
import { LogoMark, Wordmark } from "@/components/brand";
import { chooseLanguage } from "@/components/site-header";
import { Tooltip, TooltipProvider } from "@/components/ui/tooltip";
import { signOut } from "@/lib/api";
import { useText } from "@/lib/hooks";
import { setRailCollapsed, useRailCollapsed } from "@/lib/rail";
import { cn } from "@/lib/utils";

const FOCUS = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white";
const ROW = "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-start text-sm leading-snug font-medium transition-[background-color,color,transform] duration-200 motion-reduce:transition-none";
const IDLE = "text-glass-muted hover:-translate-y-px hover:bg-white/10 hover:text-white motion-reduce:hover:translate-y-0";
const OPEN = "bg-white text-glass-ink shadow-[0_0_22px_rgb(255_255_255/0.28)]";

/** A label that stays for screen readers when the rail is folded, where a tooltip shows it. */
function Label({ isCollapsed, children }) {
  return <span className={cn("min-w-0 flex-1", isCollapsed && "sr-only")}>{children}</span>;
}

function Badge({ count, isCollapsed }) {
  const { t, num } = useText();
  if (!(count > 0)) return null;
  return (
    <>
      <span aria-hidden="true" className={isCollapsed
        ? "absolute end-2 top-2 size-2 rounded-full bg-brand-orange"
        : "min-w-6 rounded-full bg-brand-orange px-1.5 text-center text-caption leading-6 font-bold text-white"}>
        {!isCollapsed && num(count)}
      </span>
      <span className="sr-only">, {t("peopleToReview", { n: count })}</span>
    </>
  );
}

function RailLink({ tab: { id, icon: Icon, label, badge }, isOpen, isCollapsed }) {
  const { t } = useText();
  const link = (
    <a href={`#${id}`} aria-current={isOpen ? "page" : undefined} className={cn(ROW, "relative", FOCUS, isOpen ? OPEN : IDLE)}>
      <Icon aria-hidden="true" className="size-5 shrink-0" strokeWidth={isOpen ? 2.4 : 2} />
      <Label isCollapsed={isCollapsed}>{t(label)}</Label>
      <Badge count={badge} isCollapsed={isCollapsed} />
    </a>
  );
  return isCollapsed ? <Tooltip label={t(label)}>{link}</Tooltip> : link;
}

/** An action in the footer: icon and label expanded, icon and tooltip folded. */
function RailButton({ icon: Icon, label, lang, isCollapsed, onClick, ...aria }) {
  const button = (
    <button type="button" lang={lang} onClick={onClick} className={cn(ROW, FOCUS, IDLE)} {...aria}>
      <Icon aria-hidden="true" className="size-5 shrink-0" />
      <Label isCollapsed={isCollapsed}>{label}</Label>
    </button>
  );
  return isCollapsed ? <Tooltip label={label}>{button}</Tooltip> : button;
}

function SearchField({ query, onQuery, isCollapsed, inputRef, onExpand }) {
  const { t } = useText();
  if (isCollapsed) return <RailButton icon={Search} label={t("searchMenu")} isCollapsed onClick={onExpand} />;
  return (
    <label className={cn(ROW, "cursor-text bg-white/8 ring-1 ring-white/12 focus-within:ring-2 focus-within:ring-white")}>
      <Search aria-hidden="true" className="size-5 shrink-0" />
      <input ref={inputRef} type="search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder={t("searchMenu")} aria-label={t("searchMenu")}
        className="min-h-11 min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-glass-muted" />
    </label>
  );
}

function Person({ user, isCollapsed }) {
  const { t } = useText();
  const name = user?.name || user?.email || "";
  return (
    <div className="flex items-center gap-3 px-3 py-1">
      <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-white/15 text-sm font-bold">{[...name][0]?.toUpperCase()}</span>
      <span className={cn("min-w-0 leading-snug", isCollapsed && "sr-only")}>
        <span className="block text-sm font-semibold break-words">{name}</span>
        <span className="block text-caption text-glass-muted">{t("roleAdmin")}</span>
      </span>
    </div>
  );
}

/** Arrow keys move between the links; Tab still visits each one. */
function moveFocus(event) {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!step) return;
  const links = [...event.currentTarget.querySelectorAll("a[href]")];
  const next = links[links.indexOf(document.activeElement) + step];
  if (!next) return;
  event.preventDefault();
  next.focus();
}

/** The Admin's floating glass rail: icons only, or 260px with labels. Wide screens only. */
export function AdminRail({ views, view, user }) {
  const { t, lang } = useText();
  const isCollapsed = useRailCollapsed();
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const wantsSearch = useRef(false);
  const shown = views.filter((v) => t(v.label).toLowerCase().includes(query.trim().toLowerCase()));
  const toggleLabel = t(isCollapsed ? "expandMenu" : "collapseMenu");
  const Toggle = isCollapsed ? ChevronsRight : ChevronsLeft;
  const other = lang === "bn" ? "en" : "bn";

  useEffect(() => {
    if (!isCollapsed && wantsSearch.current) {
      wantsSearch.current = false;
      inputRef.current?.focus();
    }
  }, [isCollapsed]);

  return (
    <TooltipProvider delay={150}>
      <nav aria-label={t("mainMenu")}
        className={cn(
          "glass topnav:backdrop-blur-sm fixed inset-y-3 start-3 z-50 hidden flex-col gap-2 overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:none] p-3 transition-[width] duration-200 ease-out motion-reduce:transition-none topnav:flex",
          isCollapsed ? "w-18" : "w-65",
        )}>
        <div className="flex min-h-12 items-center gap-2">
          <LogoMark className="size-9 shrink-0" />
          <span className={cn("min-w-0 flex-1 leading-snug", isCollapsed && "sr-only")}>
            <span className="block text-base font-bold"><Wordmark /></span>
            <span className="block text-caption text-glass-muted">{t("tagline")}</span>
          </span>
        </div>
        <SearchField query={query} onQuery={setQuery} isCollapsed={isCollapsed} inputRef={inputRef}
          onExpand={() => { wantsSearch.current = true; setRailCollapsed(false); }} />
        <div role="presentation" onKeyDown={moveFocus} className="-mx-1 grid min-h-32 flex-1 content-start gap-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden overscroll-contain px-1 py-1">
          {shown.map((v) => <RailLink key={v.id} tab={v} isOpen={v.id === view?.id} isCollapsed={isCollapsed} />)}
          {shown.length === 0 && <p className="px-3 py-2 text-sm text-glass-muted" role="status">{t("noMenuMatch")}</p>}
        </div>
        <div className="grid gap-1 border-t border-white/12 pt-2">
          <Person user={user} isCollapsed={isCollapsed} />
          <RailButton icon={Languages} label={t("otherLanguage")} lang={other} isCollapsed={isCollapsed} onClick={() => chooseLanguage(other, user)} />
          <RailButton icon={LogOut} label={t("signOut")} isCollapsed={isCollapsed} onClick={signOut} />
          <RailButton icon={Toggle} label={toggleLabel} isCollapsed={isCollapsed} aria-expanded={!isCollapsed} onClick={() => setRailCollapsed(!isCollapsed)} />
        </div>
      </nav>
    </TooltipProvider>
  );
}
