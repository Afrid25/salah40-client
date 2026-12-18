"use client";

import { useId, useState } from "react";
import { CircleAlert, Eye, EyeOff } from "lucide-react";
import { MosqueScene } from "@/components/mosque-scene";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useText } from "@/lib/hooks";
import { cn } from "@/lib/utils";

// --- Forms

/** `hint` explains the field; `error` replaces it with what is wrong, which is announced. */
export function Field({ label, icon: Icon, hint, error, className, children, ...props }) {
  const id = useId();
  const note = error ?? hint;
  const noteId = note ? `${id}-note` : props["aria-describedby"];
  return (
    <div className="grid gap-2">
      <Label htmlFor={id} className="leading-relaxed">{label}</Label>
      <div className="relative">
        {Icon && <Icon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground" />}
        <Input id={id} className={cn(Icon && "pl-11", className)} {...props} aria-describedby={noteId} aria-invalid={error ? true : undefined} />
        {children}
      </div>
      {note && <p id={noteId} role={error ? "alert" : undefined} className={cn("text-sm leading-relaxed", error ? "text-destructive" : "text-muted-foreground")}>{note}</p>}
    </div>
  );
}

export function PasswordField(props) {
  const { t } = useText();
  const [isShown, setShown] = useState(false);
  const Icon = isShown ? EyeOff : Eye;
  return (
    <Field {...props} type={isShown ? "text" : "password"} className="pr-12">
      <button type="button" aria-label={t("showPassword")} aria-pressed={isShown} onClick={() => setShown(!isShown)}
        className="absolute top-0 right-0 grid size-11 place-items-center rounded-lg text-muted-foreground hover:text-foreground focus-visible:outline-2">
        <Icon aria-hidden="true" className="size-5" />
      </button>
    </Field>
  );
}

export function Select({ label, children, ...props }) {
  const id = useId();
  return (
    <div className="grid gap-2">
      <Label htmlFor={id} className="leading-relaxed">{label}</Label>
      <select id={id} className="min-h-11 w-full rounded-lg border border-input bg-card px-3 text-base focus-visible:ring-3 focus-visible:ring-ring/50" {...props}>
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
      <CircleAlert aria-hidden="true" />
      <AlertDescription>{err(error)}</AlertDescription>
    </Alert>
  );
}

/** A form that reports its fields as an object, shows errors and prevents double sending. */
export function Form({ action, onSubmit, submitLabel, reserveError = false, children }) {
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
      {reserveError ? <div className="min-h-16 sm:min-h-11"><ErrorNote error={error} /></div> : <ErrorNote error={error} />}
      <Button type="submit" disabled={busy}>{submitLabel}</Button>
    </form>
  );
}

/** A few choices of which one is always on. */
export function Segmented({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-muted p-1">
      {options.map(({ value: option, label: text, icon: Icon }) => (
        <button key={option} type="button" aria-pressed={option === value} onClick={() => onChange(option)}
          className={cn(
            "flex min-h-11 items-center justify-center gap-2 rounded-lg px-2 text-sm leading-relaxed font-medium focus-visible:outline-2",
            option === value ? "bg-card text-active shadow-xs" : "text-muted-foreground hover:text-foreground",
          )}>
          {Icon && <Icon aria-hidden="true" className="size-4 shrink-0" />}
          {text}
        </button>
      ))}
    </div>
  );
}

// --- States

export function Empty({ title, children, action }) {
  return (
    <div className="grid justify-items-center gap-3 py-4 text-center">
      <div className="relative h-24 w-40 overflow-hidden rounded-xl"><MosqueScene variant="compact" /></div>
      {title && <p className="max-w-sm leading-relaxed font-semibold">{title}</p>}
      <p className="max-w-xs leading-relaxed text-muted-foreground">{children}</p>
      {action}
    </div>
  );
}

export function Loading() {
  const { t } = useText();
  return (
    <div role="status" className="grid gap-3">
      <span className="sr-only">{t("loading")}</span>
      <Skeleton className="h-24 rounded-xl" />
      <Skeleton className="h-14 rounded-xl" />
      <Skeleton className="h-14 rounded-xl" />
    </div>
  );
}

/** Loading, error and empty states for anything fetched with useLoad. */
export function Loaded({ from, empty, loading, children }) {
  const { t } = useText();
  if (from.loading) return loading ?? <Loading />;
  if (from.error) {
    return (
      <div className="grid gap-3">
        <ErrorNote error={from.error} />
        <Button variant="outline" onClick={from.reload}>{t("retry")}</Button>
      </div>
    );
  }
  const list = from.data?.data ?? from.data;
  if (Array.isArray(list) && list.length === 0) return <Empty>{empty ?? t("none")}</Empty>;
  return children(from.data);
}

// --- Layout

export function Panel({ title, action, children }) {
  return (
    <Card>
      <CardHeader className="flex items-center justify-between gap-3">
        <h2 className="text-lg leading-relaxed font-semibold">{title}</h2>
        {action}
      </CardHeader>
      <CardContent className="grid gap-4">{children}</CardContent>
    </Card>
  );
}

export function Modal({ title, help, close, children }) {
  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="pr-8 leading-relaxed">{title}</DialogTitle>
          <DialogDescription className="leading-relaxed">{help}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

export function ConfirmDialog({ title, help, confirmLabel, work, close }) {
  const { t } = useText();
  const { busy, error, run } = work;
  return (
    <Modal title={title} help={help} close={close}>
      <ErrorNote error={error} />
      <Button variant="destructive" disabled={busy} onClick={async () => { if (await run()) close(); }}>{confirmLabel}</Button>
      <Button variant="ghost" onClick={close}>{t("cancel")}</Button>
    </Modal>
  );
}

const RING_RADIUS = 42;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

/** `label` says the same thing in words, for a screen reader. */
export function ProgressRing({ value, max, label, className, children }) {
  const id = useId();
  const share = max > 0 ? Math.min(value / max, 1) : 0;
  return (
    <div role="img" aria-label={label} className={cn("relative grid size-28 shrink-0 place-items-center", className)}>
      <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
        <defs>
          <linearGradient id={id}><stop offset="0" stopColor="var(--brand-blue)" /><stop offset="1" stopColor="var(--brand-sky)" /></linearGradient>
        </defs>
        <circle cx="50" cy="50" r={RING_RADIUS} fill="none" strokeWidth="9" className="stroke-muted" />
        {share > 0 && (
          <circle cx="50" cy="50" r={RING_RADIUS} fill="none" strokeWidth="9" strokeLinecap="round" stroke={`url(#${id})`}
            strokeDasharray={`${share * RING_LENGTH} ${RING_LENGTH}`} />
        )}
      </svg>
      <div aria-hidden="true" className="text-center leading-tight">{children}</div>
    </div>
  );
}

export function Pager({ meta, page, setPage }) {
  const { t, num } = useText();
  const pages = Math.max(1, Math.ceil((meta?.total ?? 0) / (meta?.limit ?? 25)));
  if (pages < 2) return null;
  return (
    <nav aria-label={t("pages")} className="flex items-center justify-between gap-2">
      <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>{t("previous")}</Button>
      <span>{num(page)} / {num(pages)}</span>
      <Button variant="outline" disabled={page >= pages} onClick={() => setPage(page + 1)}>{t("next")}</Button>
    </nav>
  );
}
