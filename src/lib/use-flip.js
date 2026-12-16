"use client";

import { useLayoutEffect, useRef } from "react";

const MOVE_MS = 250;

/** Slides the children of a list from where they were to where they are now, so a row that moves is seen moving. */
export function useFlip(listRef) {
  const tops = useRef(new Map());
  useLayoutEffect(() => {
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const now = new Map();
    for (const el of listRef.current?.children ?? []) {
      const top = el.offsetTop;
      const before = tops.current.get(el.dataset.id);
      now.set(el.dataset.id, top);
      if (!isStill && before !== undefined && before !== top) {
        el.animate([{ transform: `translateY(${before - top}px)` }, { transform: "none" }], { duration: MOVE_MS, easing: "ease-out" });
      }
    }
    tops.current = now;
  });
}
