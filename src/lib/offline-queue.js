"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { api } from "@/lib/api";

const DB = "salah40-queue";
const STORE = "writes";
const SYNC_EVERY_MS = 30_000;
/** Answers that mean "try again later": nothing was refused, the server just could not take it now. */
const LATER = new Set(["NETWORK", "TIMEOUT", "SERVER_ERROR", "BUSY", "TOO_MANY_REQUESTS"]);

const open = () => new Promise((resolve, reject) => {
  const request = indexedDB.open(DB, 1);
  request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "key" });
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

async function run(mode, work) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = work(tx.objectStore(STORE));
    tx.oncomplete = () => { db.close(); resolve(request?.result); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

// --- What is waiting, shared by every screen

const listeners = new Set();
let items = [];
let failures = [];
let isSyncing = false;
const synced = new Set();

const emit = () => listeners.forEach((fn) => fn());
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const snapshot = () => ({ items, failures, isSyncing });
let last = snapshot();
const read = () => {
  const now = snapshot();
  if (now.items !== last.items || now.failures !== last.failures || now.isSyncing !== last.isSyncing) last = now;
  return last;
};

async function refresh() {
  items = ((await run("readonly", (s) => s.getAll())) ?? []).toSorted((a, b) => a.tappedAt.localeCompare(b.tappedAt));
  emit();
}

/**
 * Keeps a record that could not be sent. The client's own key makes the later send the same record, so
 * it can never be saved twice. `tappedAt` is when the mentor tapped, which the server checks the lock against.
 */
export async function enqueue(item) {
  await run("readwrite", (s) => s.put({ ...item, tappedAt: new Date().toISOString() }));
  await refresh();
}

/** Called with each record the server accepted from the queue. */
export function onSynced(fn) {
  synced.add(fn);
  return () => synced.delete(fn);
}

const send = ({ enrollmentId, key, name, ...entry }) => api.post(`/enrollments/${enrollmentId}/attendance`, { ...entry, requestKey: key }, { retry: false });

/** Sends what is waiting, oldest first, and stops at the first one the network or server could not take. */
export async function syncQueue() {
  if (isSyncing || typeof navigator === "undefined" || !navigator.onLine) return;
  isSyncing = true;
  emit();
  try {
    await refresh();
    for (const item of items) {
      try {
        await send(item);
        synced.forEach((fn) => fn(item));
      } catch (error) {
        if (LATER.has(error.code)) break;
        // Already recorded by someone else counts as done; anything else is refused for good, so say so.
        if (error.code !== "SLOT_TAKEN") failures = [...failures, { key: item.key, name: item.name, prayer: item.prayer, code: error.code }];
      }
      await run("readwrite", (s) => s.delete(item.key));
    }
  } finally {
    isSyncing = false;
    await refresh().catch(() => {});
  }
}

export function dismissFailures() {
  failures = [];
  emit();
}

/** The waiting records, and a keeper that sends them when back online, on return to the app, and every 30 seconds. */
export function useQueue({ isKeeper = false } = {}) {
  const state = useSyncExternalStore(subscribe, read, read);
  const [, setReady] = useState(false);
  useEffect(() => {
    refresh().then(() => setReady(true)).catch(() => {});
  }, []);
  useEffect(() => {
    if (!isKeeper) return undefined;
    const go = () => { if (document.visibilityState !== "hidden") syncQueue(); };
    const timer = setInterval(go, SYNC_EVERY_MS);
    window.addEventListener("online", go);
    window.addEventListener("focus", go);
    document.addEventListener("visibilitychange", go);
    go();
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", go);
      window.removeEventListener("focus", go);
      document.removeEventListener("visibilitychange", go);
    };
  }, [isKeeper]);
  return state;
}

/** Whether a failure means the phone could not reach the server, so the record should wait instead of failing. */
export const isUnreached = (error) => error?.code === "NETWORK" || error?.code === "TIMEOUT";
