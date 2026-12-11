"use client";

import { useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

function Tab({ tab: { id, icon: Icon, label }, isOpen }) {
  const { t } = useText();
  return (
    <li className="min-w-0 flex-1 topnav:flex-none">
      <a
        href={`#${id}`}
        aria-current={isOpen ? "page" : undefined}
        className={cn(
          "flex min-h-14 flex-col items-center justify-center rounded-lg px-1 text-xs leading-relaxed font-medium hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2",
          "topnav:min-h-11 topnav:flex-row topnav:gap-2 topnav:px-3 topnav:text-sm topnav:hover:bg-muted",
          isOpen ? "text-primary topnav:bg-secondary" : "text-muted-foreground",
        )}
      >
        <span className={cn("rounded-full px-4 py-0.5 topnav:p-0", isOpen && "bg-secondary topnav:bg-transparent")}>
          <Icon aria-hidden="true" className="size-5 topnav:size-4" />
        </span>
        <span className="max-w-full truncate">{t(label)}</span>
      </a>
    </li>
  );
}

/** One list: a bar along the bottom on phones and in the installed app, part of the header elsewhere. */
export function AppNav({ tabs, view }) {
  const { t } = useText();
  return (
    <nav
      aria-label={t("mainMenu")}
      className="fixed inset-x-0 bottom-0 border-t bg-card pb-[env(safe-area-inset-bottom)] topnav:static topnav:border-0 topnav:pb-0"
    >
      <ul className="edges mx-auto flex max-w-2xl topnav:gap-1 topnav:px-0">
        {tabs.map((tab) => <Tab key={tab.id} tab={tab} isOpen={tab.id === view} />)}
      </ul>
    </nav>
  );
}
