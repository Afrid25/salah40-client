"use client";

import { useState } from "react";
import { Download, Undo2 } from "lucide-react";
import { EntryLine, FundsCard, useTaka } from "@/components/feed/funds-card";
import { ErrorNote, Field, Loaded, Panel, Select } from "@/components/parts";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { takaWords } from "@/lib/fund-report";
import { useAction, useLoad, useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const FUNDS = ["TABARRUK", "PRIZE"];
const LABEL = { TABARRUK: "fundTabarruk", PRIZE: "fundPrize" };
const MAX_AMOUNT = 10_000_000;
const MAX_NOTE = 200;
const MAX_DONOR = 60;
const MAX_DESCRIPTION = 60;
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
const BLANK = { donorName: "", isAnonymous: false, amount: "", note: "" };

/** What the server takes: money in names a giver and is cash, an item or both; money out has an amount, a reason and a day. */
function entryBody(form) {
  const note = form.note.trim();
  const amount = form.amount === "" ? undefined : Number(form.amount);
  if (form.type === "OUT") return { fund: form.fund, type: "OUT", amount, note, date: form.date };
  return {
    fund: form.fund, type: "IN", donorName: form.donorName.trim(), isAnonymous: form.isAnonymous, amount,
    note: note || (amount === undefined ? "" : takaWords(amount)), date: form.isDateUnknown ? null : form.date,
  };
}

/** The message for the first thing wrong with a form, or null. */
function problemWith(form, body) {
  const hasBadAmount = body.amount !== undefined && !(Number.isInteger(body.amount) && body.amount >= 1 && body.amount <= MAX_AMOUNT);
  if (hasBadAmount || (body.type === "OUT" && body.amount === undefined)) return ["fundAmountInvalid", { max: MAX_AMOUNT }];
  if (body.type === "IN" && body.donorName === "") return ["fundNeedsDonor"];
  if (body.type === "IN" && body.note === "") return ["fundNeedsGift"];
  if (body.type === "OUT" && body.note === "") return ["fundNeedsNote"];
  if (body.date === "") return ["fundNeedsDate"];
  return null;
}

/** Adds one entry. A fund going below zero is allowed, with a warning. */
function EntryForm({ onAdded }) {
  const { t } = useText();
  const taka = useTaka();
  const action = useAction();
  const [form, setForm] = useState({ fund: "TABARRUK", type: "IN", ...BLANK, date: today(), isDateUnknown: false });
  const [warning, setWarning] = useState(null);
  const [invalid, setInvalid] = useState(null);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const isIn = form.type === "IN";

  async function submit(event) {
    event.preventDefault();
    const body = entryBody(form);
    const problem = problemWith(form, body);
    setInvalid(problem && t(...problem));
    if (problem) return;
    const done = await action.run(async () => {
      const result = await api.post("/admin/funds/entries", body);
      setWarning(result.isNegative ? t("fundNegative", { fund: t(LABEL[form.fund]), balance: taka(result.balanceAfter) }) : null);
    });
    if (done) { set(BLANK); onAdded(); }
  }

  return (
    <Panel title={t("fundAddEntry")}>
      <form onSubmit={submit} className="grid gap-3 md:grid-cols-2" noValidate>
        <Select label={t("fund")} value={form.fund} onChange={(e) => set({ fund: e.target.value })}>
          {FUNDS.map((f) => <option key={f} value={f}>{t(LABEL[f])}</option>)}
        </Select>
        <Select label={t("fundKind")} value={form.type} onChange={(e) => set({ type: e.target.value, isDateUnknown: false })}>
          <option value="IN">{t("fundIn")}</option>
          <option value="OUT">{t("fundOut")}</option>
        </Select>
        {isIn && (
          <div className="grid gap-2 md:col-span-2">
            <Field label={t("fundDonor")} maxLength={MAX_DONOR} autoComplete="off" value={form.donorName} onChange={(e) => set({ donorName: e.target.value })} />
            <label className="flex min-h-11 items-center gap-3 text-sm leading-relaxed">
              <input type="checkbox" className="size-5" checked={form.isAnonymous} onChange={(e) => set({ isAnonymous: e.target.checked })} />{t("fundAnonymous")}
            </label>
          </div>
        )}
        <Field label={isIn ? t("fundAmountOptional") : t("amountTaka")} type="text" inputMode="numeric" autoComplete="off" value={form.amount} onChange={(e) => set({ amount: e.target.value.replace(/\D/g, "") })} />
        <div className="grid gap-2">
          <Field label={t("date")} type="date" value={form.isDateUnknown ? "" : form.date} disabled={form.isDateUnknown} max={today()} onChange={(e) => set({ date: e.target.value })} />
          {isIn && (
            <label className="flex min-h-11 items-center gap-3 text-sm leading-relaxed">
              <input type="checkbox" className="size-5" checked={form.isDateUnknown} onChange={(e) => set({ isDateUnknown: e.target.checked })} />{t("fundDateUnknown")}
            </label>
          )}
        </div>
        <div className="md:col-span-2">
          <Field label={isIn ? t("fundDescription") : t("note")} maxLength={isIn ? MAX_DESCRIPTION : MAX_NOTE} hint={t("charsLeft", { n: (isIn ? MAX_DESCRIPTION : MAX_NOTE) - form.note.length })} value={form.note} onChange={(e) => set({ note: e.target.value })} />
        </div>
        <div className="grid gap-2 md:col-span-2">
          {invalid && <p role="alert" className="text-sm leading-relaxed text-destructive">{invalid}</p>}
          <ErrorNote error={action.error} />
          {warning && <p role="alert" className="rounded-lg border border-late bg-late/10 p-3 text-sm leading-relaxed">{warning}</p>}
          <Button type="submit" disabled={action.busy} className="min-h-12">{t("fundSave")}</Button>
        </div>
      </form>
    </Panel>
  );
}

function LedgerRow({ entry, onReversed }) {
  const { t } = useText();
  const taka = useTaka();
  const action = useAction();
  const [isAsking, setAsking] = useState(false);
  const [reason, setReason] = useState("");
  const canReverse = !entry.reversesId && !entry.isReversed;

  async function reverse(event) {
    event.preventDefault();
    if (await action.run(() => api.post(`/admin/funds/entries/${entry._id}/reverse`, { reason: reason.trim() }))) { setAsking(false); onReversed(); }
  }

  return (
    <li className={cn("grid gap-2 py-2", entry.isReversed && "opacity-60")}>
      <div className="flex items-start justify-between gap-3">
        <ul className="min-w-0 flex-1"><EntryLine entry={entry} /></ul>
        <span className="shrink-0 text-caption text-muted-foreground">{t("balanceAfter", { balance: taka(entry.balanceAfter) })}</span>
      </div>
      {entry.isReversed && <p className="text-caption text-muted-foreground">{t("reversedAlready")}</p>}
      {canReverse && !isAsking && <Button variant="outline" className="min-h-11 justify-self-start" onClick={() => setAsking(true)}><Undo2 aria-hidden="true" />{t("fundReverse")}</Button>}
      {isAsking && (
        <form onSubmit={reverse} className="grid gap-2" noValidate>
          <Field label={t("fundReverseReason")} maxLength={MAX_NOTE} value={reason} onChange={(e) => setReason(e.target.value)} />
          <ErrorNote error={action.error} />
          <div className="flex gap-2">
            <Button type="submit" disabled={action.busy || reason.trim() === ""} className="min-h-11">{t("fundReverse")}</Button>
            <Button type="button" variant="outline" className="min-h-11" onClick={() => setAsking(false)}>{t("cancel")}</Button>
          </div>
        </form>
      )}
    </li>
  );
}

/** One fund's whole ledger, newest first, each line with the balance it left; filter by date; export as CSV. */
function Ledger({ fund, version, onChanged }) {
  const { t } = useText();
  const [range, setRange] = useState({ from: "", to: "" });
  const query = new URLSearchParams({ fund, ...(range.from && { from: range.from }), ...(range.to && { to: range.to }) }).toString();
  const rows = useLoad(`ledger|${query}|${version}`, () => api.get(`/admin/funds/ledger?${query}`));
  return (
    <Panel title={t(LABEL[fund])} action={<a className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium text-info hover:underline" href={`/api/admin/funds/ledger.csv?${query}`} download><Download aria-hidden="true" className="size-4" />{t("exportCsv")}</a>}>
      <div className="grid grid-cols-2 gap-3">
        <Field label={t("from")} type="date" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} />
        <Field label={t("to")} type="date" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} />
      </div>
      <Loaded from={rows} empty={t("fundNoEntries")}>{(list) => <ul className="divide-y">{list.map((e) => <LedgerRow key={e._id} entry={e} onReversed={onChanged} />)}</ul>}</Loaded>
    </Panel>
  );
}

/** Admin → Funds: the totals and the report, add to the ledger, read it, correct it by reversal. Nothing is edited or deleted. */
export function AdminFunds() {
  const [version, setVersion] = useState(0);
  const changed = () => setVersion((v) => v + 1);
  return (
    <>
      <FundsCard canReport version={version} />
      <EntryForm onAdded={changed} />
      {FUNDS.map((fund) => <Ledger key={fund} fund={fund} version={version} onChanged={changed} />)}
    </>
  );
}
