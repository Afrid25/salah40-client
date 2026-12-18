"use client";

import { FundsSkeleton } from "@/components/feed/feed-skeletons";
import { Loaded, Panel } from "@/components/parts";
import { FundReportDownload } from "@/components/report/fund-report-download";
import { api } from "@/lib/api";
import { useLoad, useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const FUND_LABEL = { TABARRUK: "fundTabarruk", PRIZE: "fundPrize" };

/** ৳ in the reader's own digits. */
export function useTaka() {
  const { num } = useText();
  return (amount) => `${amount < 0 ? "−" : ""}৳${num(Math.abs(amount))}`;
}

/** One ledger line. A gift names its giver (an anonymous one only to the Admin, who is also told it is hidden) and is cash, or an item with no amount. */
export function EntryLine({ entry }) {
  const { t, day } = useText();
  const taka = useTaka();
  const isIn = entry.type === "IN";
  const hasAmount = typeof entry.amount === "number";
  const giver = entry.donorName || (entry.isAnonymous ? t("fundAnonymousName") : null);
  return (
    <li className="flex items-baseline justify-between gap-3 text-sm leading-relaxed">
      <span className="min-w-0 break-words">
        <span className="text-muted-foreground">{entry.date ? day(entry.date) : t("fundDateUnknown")}</span>{" "}
        {!entry.reversesId && giver && <span className="font-semibold">{giver}{entry.isAnonymous && entry.donorName && <span className="font-normal text-muted-foreground"> ({t("fundHiddenFromOthers")})</span>}{" · "}</span>}
        {entry.reversesId ? t("reversal") : entry.note}
      </span>
      <span className={cn("shrink-0 font-semibold", isIn ? "text-success" : "text-destructive")}>
        <span className="sr-only">{t(isIn ? "fundIn" : "fundOut")} </span>
        {hasAmount ? <>{isIn ? "+" : "−"}{taka(entry.amount)}</> : isIn ? t("fundItem") : "—"}
      </span>
    </li>
  );
}

function Figure({ label, value, className }) {
  return <p className="flex items-baseline justify-between gap-3 text-sm"><span className="text-muted-foreground">{label}</span><span className={cn("font-semibold", className)}>{value}</span></p>;
}

/** One fund's totals for anyone signed in, and the latest gifts for staff. */
function FundBlock({ fund }) {
  const { t, time, num } = useText();
  const taka = useTaka();
  return (
    <section aria-label={t(FUND_LABEL[fund.fund])} className="grid gap-2 rounded-xl border p-3" data-fund={fund.fund}>
      <h3 className="leading-relaxed font-semibold">{t(FUND_LABEL[fund.fund])}</h3>
      <p className="text-sm text-muted-foreground">{t("fundTotalCash")}</p>
      <p className="-mt-2 text-2xl font-bold">{taka(fund.cashIn)}</p>
      {fund.itemCount > 0 && <Figure label={t("fundItemCount")} value={num(fund.itemCount)} />}
      {fund.cashOut > 0 && (
        <>
          <Figure label={t("fundSpent")} value={taka(fund.cashOut)} className="text-destructive" />
          <Figure label={t("fundLeft")} value={taka(fund.balance)} className={cn(fund.balance < 0 && "text-destructive")} />
        </>
      )}
      <p className="text-caption text-muted-foreground">{fund.updatedAt ? t("fundUpdated", { when: time(fund.updatedAt) }) : t("fundNoEntries")}</p>
      {fund.recent?.length > 0 && <ul className="grid gap-1.5 border-t pt-2">{fund.recent.map((e) => <EntryLine key={e._id} entry={e} />)}</ul>}
    </section>
  );
}

/**
 * Both funds' totals, for every signed-in person. Staff also get the latest gifts and the report button (`canReport`); the server holds that
 * line too. `version` reloads it after the Admin adds an entry. Read only.
 */
export function FundsCard({ canReport = false, version = 0 }) {
  const { t } = useText();
  const funds = useLoad(`feed-funds|${version}`, () => api.get("/feed/funds"));
  return (
    <Panel title={t("funds")} action={canReport ? <FundReportDownload size="default" /> : null}>
      <Loaded from={funds} loading={<FundsSkeleton />}>{(list) => <div className="grid gap-3 md:grid-cols-2">{list.map((f) => <FundBlock key={f.fund} fund={f} />)}</div>}</Loaded>
    </Panel>
  );
}
