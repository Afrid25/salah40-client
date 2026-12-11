"use client";

import { useEffect, useSyncExternalStore } from "react";
import { THEME_KEY } from "./theme-script";

export const THEMES = ["light", "dark", "system"];
const listeners = new Set();
let memory = null;

function readTheme() {
  if (memory) return memory;
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return THEMES.includes(saved) ? saved : "system";
  } catch {
    return "system";
  }
}

const deviceIsDark = () => window.matchMedia("(prefers-color-scheme: dark)");

function apply() {
  const theme = readTheme();
  document.documentElement.classList.toggle("dark", theme === "dark" || (theme === "system" && deviceIsDark().matches));
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export function setTheme(theme) {
  memory = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Private browsing: the choice lasts until the page closes.
  }
  apply();
  listeners.forEach((fn) => fn());
}

export const useTheme = () => useSyncExternalStore(subscribe, readTheme, () => "system");

/** Follows the device while the choice is "system". */
export function useDeviceTheme() {
  useEffect(() => {
    const device = deviceIsDark();
    device.addEventListener("change", apply);
    return () => device.removeEventListener("change", apply);
  }, []);
}
