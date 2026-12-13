"use client";

import { useCallback, useEffect, useEffectEvent, useState, useSyncExternalStore } from "react";
import { currentYear, errorText, formatClock, formatDate, formatNumber, formatTime, translate } from "./i18n";

// --- Language, remembered on this device
const KEY = "salah40-lang";
const listeners = new Set();
let memory = null;

function readLang() {
  if (memory) return memory;
  try {
    return localStorage.getItem(KEY) === "en" ? "en" : "bn";
  } catch {
    return "bn";
  }
}
const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
export function setLang(lang) {
  memory = lang;
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    // Private browsing: the choice lasts until the page closes.
  }
  listeners.forEach((fn) => fn());
}

export function useText() {
  const lang = useSyncExternalStore(subscribe, readLang, () => "bn");
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return {
    lang,
    t: (key, vars) => translate(lang, key, vars),
    err: (error) => errorText(lang, error?.code),
    num: (n) => formatNumber(lang, n),
    year: () => currentYear(lang),
    day: (date) => formatDate(lang, date),
    time: (iso) => formatTime(lang, iso),
    clock: (hhmm) => formatClock(lang, hhmm),
  };
}

/** Loads data, and again whenever `key` changes or `reload` is called. */
export function useLoad(key, load) {
  const [state, setState] = useState({ key: null, data: null, error: null });
  const [tick, setTick] = useState(0);
  const loadEffect = useEffectEvent(load);
  useEffect(() => {
    let current = true;
    loadEffect().then(
      (data) => current && setState({ key, data, error: null }),
      (error) => current && setState({ key, data: null, error }),
    );
    return () => {
      current = false;
    };
  }, [key, tick]);
  const reload = useCallback(() => setTick((n) => n + 1), []);
  const fresh = state.key === key;
  return { data: fresh ? state.data : null, error: fresh ? state.error : null, loading: !fresh, reload };
}

/** Runs an action once at a time, keeping its error. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  async function run(work) {
    if (busy) return false;
    setBusy(true);
    setError(null);
    try {
      await work();
      return true;
    } catch (e) {
      setError(e);
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, run, clear: () => setError(null) };
}
