"use client";

import { useEffect, useRef } from "react";

const DURATION_MS = 1500;
const PIECES = 70; // few enough for a low-end phone
const MAX_PIXEL_RATIO = 2;
const GRAVITY = 0.00045; // of the screen height, per ms²
/** The theme's red, blue and gold, with white. */
const COLORS = ["#e5232a", "#1565c0", "#ffb547", "#ffffff"];

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Pieces burst outwards from the middle of the screen, where the dialog is. */
function makePieces(width, height) {
  return Array.from({ length: PIECES }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = (0.4 + Math.random() * 0.6) * Math.min(width, height) * 0.0012;
    return {
      x: width / 2, y: height / 2, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 0.25,
      size: 5 + Math.random() * 5, spin: Math.random() * Math.PI, color: COLORS[Math.floor(Math.random() * COLORS.length)],
    };
  });
}

function draw(ctx, pieces, t, height) {
  const fade = Math.max(0, 1 - t / DURATION_MS);
  for (const p of pieces) {
    const x = p.x + p.vx * t;
    const y = p.y + p.vy * t + GRAVITY * height * t * t * 0.5;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(x, y);
    ctx.rotate(p.spin + t * 0.01);
    ctx.fillStyle = p.color;
    ctx.strokeStyle = "rgba(0,0,0,0.15)"; // so white shows on a light page
    ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    ctx.strokeRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    ctx.restore();
  }
}

/** A short burst of confetti over the page. Never catches a click; skipped when motion is reduced. */
export function Confetti() {
  const canvas = useRef(null);
  useEffect(() => {
    const el = canvas.current;
    if (!el || reducedMotion()) return undefined;
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    const { innerWidth: width, innerHeight: height } = window;
    Object.assign(el, { width: width * ratio, height: height * ratio });
    const ctx = el.getContext("2d");
    ctx.scale(ratio, ratio);
    const pieces = makePieces(width, height);
    const start = performance.now();
    let frame = requestAnimationFrame(function step(time) {
      const t = time - start;
      ctx.clearRect(0, 0, width, height);
      if (t >= DURATION_MS) return;
      draw(ctx, pieces, t, height);
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] size-full" />;
}
