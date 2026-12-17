"use client";

import { Loaded, Panel } from "@/components/parts";
import { api } from "@/lib/api";
import { useLoad, useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const FUND_LABEL = { TABARRUK: "fundTabarruk", PRIZE: "fundPrize" };

/** ৳ in the reader's own digits. */
export function useTaka() {
  const { num } = useText();
  return (amount) => `${amount < 0 ? "−" : ""}৳${num(Math.abs(amount))}`;
}

export function EntryLine({ entry }) {
  const { t, day } = useText();
  const taka = useTaka();
  const isIn = entry.type === "IN";
  return (
    <li className="flex items-baseline justify-between gap-3 text-sm leading-relaxed">
      <span className="min-w-0 break-words">
        <span className="text-muted-foreground">{day(entry.date)}</span>{" "}
        {entry.reversesId ? t("reversal") : entry.note}
      </span>
      <span className={cn("shrink-0 font-semibold", isIn ? "text-success" : "text-destructive")}>
        <span className="sr-only">{t(isIn ? "fundIn" : "fundOut")} </span>{isIn ? "+" : "−"}{taka(entry.amount)}
      </span>
    </li>
  );
}

function FundBlock({ fund }) {
  const { t, time } = useText();
  const taka = useTaka();
  return (
    <section aria-label={t(FUND_LABEL[fund.fund])} className="grid gap-2 rounded-xl border p-3" data-fund={fund.fund}>
      <h3 className="leading-relaxed font-semibold">{t(FUND_LABEL[fund.fund])}</h3>
      <p className={cn("text-2xl font-bold", fund.balance < 0 && "text-destructive")}>{taka(fund.balance)}</p>
      <p className="text-xs text-muted-foreground">{fund.updatedAt ? t("fundUpdated", { when: time(fund.updatedAt) }) : t("fundNoEntries")}</p>
      {fund.recent.length > 0 && <ul className="grid gap-1.5 border-t pt-2">{fund.recent.map((e) => <EntryLine key={e._id} entry={e} />)}</ul>}
    </section>
  );
}

/** Both balances and the last few entries. Read only. The server refuses a child, and a child's feed never renders this. */
export function FundsCard() {
  const { t } = useText();
  const funds = useLoad("feed-funds", () => api.get("/feed/funds"));
  return (
    <Panel title={t("funds")}>
      <Loaded from={funds}>{(list) => <div className="grid gap-3 md:grid-cols-2">{list.map((f) => <FundBlock key={f.fund} fund={f} />)}</div>}</Loaded>
    </Panel>
  );
}
