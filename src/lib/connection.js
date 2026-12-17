"use client";

import { useSyncExternalStore } from "react";

/** A request this long without an answer is called slow, so the screen says so instead of looking stuck. */
export const SLOW_AFTER_MS = 8_000;

const listeners = new Set();
let pending = 0;
let slow = 0; // requests that are slow or being tried again
let isSlow = false;

const publish = () => {
  const next = slow > 0;
  if (next === isSlow) return;
  isSlow = next;
  listeners.forEach((fn) => fn());
};

/** Marks the start of one request; the returned function marks its end. */
export function watchRequest() {
  pending += 1;
  let isCounted = false;
  const timer = setTimeout(() => { isCounted = true; slow += 1; publish(); }, SLOW_AFTER_MS);
  return () => {
    clearTimeout(timer);
    pending -= 1;
    if (isCounted) slow -= 1;
    publish();
  };
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/** True while some request is slow or being tried again. */
export const useIsSlow = () => useSyncExternalStore(subscribe, () => isSlow, () => false);

const onlineSubscribe = (fn) => {
  window.addEventListener("online", fn);
  window.addEventListener("offline", fn);
  return () => { window.removeEventListener("online", fn); window.removeEventListener("offline", fn); };
};

/** Whether the browser itself says the phone has no connection. */
export const useIsOffline = () => useSyncExternalStore(onlineSubscribe, () => !navigator.onLine, () => false);
