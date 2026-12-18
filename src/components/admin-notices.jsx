"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { NoticeCard } from "@/components/feed/notice-card";
import { ErrorNote, Field, Loaded, Panel } from "@/components/parts";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useAction, useLoad, useText } from "@/lib/hooks";

const TITLE_MAX = 80;
const BODY_MAX = 500;
const BLANK = { title: "", body: "", expiresOn: "", isPinned: false };

function NoticeForm({ initial = BLANK, id, onDone, onCancel }) {
  const { t } = useText();
  const action = useAction();
  const [form, setForm] = useState({ ...initial, expiresOn: initial.expiresOn ?? "" });
  const [now] = useState(() => Date.now());
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  async function submit(event) {
    event.preventDefault();
    const payload = { title: form.title.trim(), body: form.body.trim(), expiresOn: form.expiresOn || null, isPinned: form.isPinned };
    const done = await action.run(() => (id ? api.put(`/admin/notices/${id}`, payload) : api.post("/admin/notices", payload)));
    if (done) { setForm(BLANK); onDone(); }
  }

  return (
    <form onSubmit={submit} className="grid gap-3" noValidate>
      <Field label={t("noticeTitle")} maxLength={TITLE_MAX} hint={t("charsLeft", { n: TITLE_MAX - form.title.length })} value={form.title} onChange={(e) => set({ title: e.target.value })} />
      <div className="grid gap-2">
        <label htmlFor={`body-${id ?? "new"}`} className="text-sm leading-relaxed font-medium">{t("noticeBody")}</label>
        <textarea id={`body-${id ?? "new"}`} rows={4} maxLength={BODY_MAX} value={form.body} onChange={(e) => set({ body: e.target.value })}
          className="w-full rounded-lg border border-input bg-card p-3 text-base focus-visible:ring-3 focus-visible:ring-ring/50" />
        <p className="text-sm text-muted-foreground">{t("charsLeft", { n: BODY_MAX - form.body.length })}</p>
      </div>
      <Field label={t("noticeExpires")} type="date" value={form.expiresOn} onChange={(e) => set({ expiresOn: e.target.value })} />
      <label className="flex min-h-11 items-center gap-3 leading-relaxed">
        <input type="checkbox" className="size-5" checked={form.isPinned} onChange={(e) => set({ isPinned: e.target.checked })} />{t("noticePin")}
      </label>
      <div className="grid gap-2">
        <p className="text-sm leading-relaxed font-medium">{t("noticePreview")}</p>
        <NoticeCard now={now} isNew={!id} notice={{ ...form, _id: "preview", title: form.title.trim() || t("noticeTitle"), body: form.body.trim() || t("noticeBody"), expiresOn: form.expiresOn || null, createdAt: initial.createdAt ?? new Date(now).toISOString() }} />
      </div>
      <ErrorNote error={action.error} />
      <div className="flex gap-2">
        <Button type="submit" disabled={action.busy || !form.title.trim() || !form.body.trim()} className="min-h-12">{t(id ? "save" : "noticePost")}</Button>
        {onCancel && <Button type="button" variant="outline" className="min-h-12" onClick={onCancel}>{t("cancel")}</Button>}
      </div>
    </form>
  );
}

function Row({ notice, now, onChanged }) {
  const { t } = useText();
  const action = useAction();
  const [isEditing, setEditing] = useState(false);
  if (isEditing) return <NoticeForm id={notice._id} initial={notice} onDone={() => { setEditing(false); onChanged(); }} onCancel={() => setEditing(false)} />;
  return (
    <li className="grid gap-2">
      <NoticeCard notice={notice} now={now} />
      {notice.isExpired && <p className="text-caption text-muted-foreground">{t("noticeExpired")}</p>}
      <ErrorNote error={action.error} />
      <div className="flex gap-2">
        <Button variant="outline" className="min-h-11" onClick={() => setEditing(true)}><Pencil aria-hidden="true" />{t("edit")}</Button>
        <Button variant="outline" className="min-h-11 text-destructive" disabled={action.busy} onClick={async () => { if (await action.run(() => api.delete(`/admin/notices/${notice._id}`))) onChanged(); }}><Trash2 aria-hidden="true" />{t("delete")}</Button>
      </div>
    </li>
  );
}

/** Admin → Notices: post, edit and remove short plain-text notices. */
export function AdminNotices() {
  const { t } = useText();
  const [version, setVersion] = useState(0);
  const [now] = useState(() => Date.now());
  const list = useLoad(`admin-notices|${version}`, () => api.get("/admin/notices"));
  const changed = () => setVersion((v) => v + 1);
  return (
    <>
      <Panel title={t("noticePostNew")}><NoticeForm onDone={changed} /></Panel>
      <Panel title={t("notices")}>
        <Loaded from={list} empty={t("noNotices")}>{(rows) => <ul className="grid gap-4">{rows.map((n) => <Row key={n._id} notice={n} now={now} onChanged={changed} />)}</ul>}</Loaded>
      </Panel>
    </>
  );
}
