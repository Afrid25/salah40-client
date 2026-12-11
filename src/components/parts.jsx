"use client";

import { useId } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useText } from "@/lib/hooks";

export function Field({ label, ...props }) {
  const id = useId();
  return (
    <div className="grid gap-2">
      <Label htmlFor={id} className="leading-relaxed">{label}</Label>
      <Input id={id} {...props} />
    </div>
  );
}

export function Select({ label, children, ...props }) {
  const id = useId();
  return (
    <div className="grid gap-2">
      <Label htmlFor={id} className="leading-relaxed">{label}</Label>
      <select id={id} className="min-h-11 w-full rounded-lg border border-input bg-background px-3 text-base focus-visible:ring-3 focus-visible:ring-ring/50" {...props}>
        {children}
      </select>
    </div>
  );
}

export function ErrorNote({ error }) {
  const { err } = useText();
  if (!error) return null;
  return (
    <Alert variant="destructive" role="alert">
      <AlertDescription>{err(error)}</AlertDescription>
    </Alert>
  );
}

/** A form that reports its fields as an object, shows errors and prevents double sending. */
export function Form({ action, onSubmit, submitLabel, children }) {
  const { busy, error, run } = action;
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    if (await run(() => onSubmit(values))) form.reset();
  }
  return (
    <form onSubmit={submit} className="grid gap-4">
      {children}
      <ErrorNote error={error} />
      <Button type="submit" disabled={busy}>{submitLabel}</Button>
    </form>
  );
}

/** Loading, error and empty states for anything fetched with useLoad. */
export function Loaded({ from, empty, children }) {
  const { t } = useText();
  if (from.loading) return <p role="status" className="py-6 text-center text-muted-foreground">{t("loading")}</p>;
  if (from.error) {
    return (
      <div className="grid gap-3">
        <ErrorNote error={from.error} />
        <Button variant="outline" onClick={from.reload}>{t("retry")}</Button>
      </div>
    );
  }
  const list = from.data?.data ?? from.data;
  if (Array.isArray(list) && list.length === 0) return <p className="py-4 text-center text-muted-foreground">{empty ?? t("none")}</p>;
  return children(from.data);
}

export function Panel({ title, children }) {
  return (
    <Card>
      <CardHeader><CardTitle className="text-lg leading-relaxed">{title}</CardTitle></CardHeader>
      <CardContent className="grid gap-4">{children}</CardContent>
    </Card>
  );
}

export function Stat({ label, value, testId }) {
  return (
    <div data-testid={testId} className="px-2 text-center">
      <p className="text-3xl font-bold">{value}</p>
      <p className="text-sm leading-relaxed opacity-85">{label}</p>
    </div>
  );
}

export function Pager({ meta, page, setPage }) {
  const { t, num } = useText();
  const pages = Math.max(1, Math.ceil((meta?.total ?? 0) / (meta?.limit ?? 25)));
  if (pages < 2) return null;
  return (
    <nav className="flex items-center justify-between gap-2">
      <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>{t("previous")}</Button>
      <span>{num(page)} / {num(pages)}</span>
      <Button variant="outline" disabled={page >= pages} onClick={() => setPage(page + 1)}>{t("next")}</Button>
    </nav>
  );
}
