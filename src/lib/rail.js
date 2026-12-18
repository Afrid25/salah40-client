"use client";

import { useSyncExternalStore } from "react";

// Whether the Admin's side rail is folded to icons, remembered on this device.
const KEY = "salah40-rail";
const listeners = new Set();
let memory = null;

function read() {
  if (memory !== null) return memory;
  try {
    return localStorage.getItem(KEY) === "collapsed";
  } catch {
    return false;
  }
}
const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export function setRailCollapsed(isCollapsed) {
  memory = isCollapsed;
  try {
    localStorage.setItem(KEY, isCollapsed ? "collapsed" : "open");
  } catch {
    // Private browsing: the choice lasts until the page closes.
  }
  listeners.forEach((fn) => fn());
}

export const useRailCollapsed = () => useSyncExternalStore(subscribe, read, () => false);
