"use client";

import { useEffect, useRef } from "react";
import {
  LEFT_BRACKET_PATHS,
  LEFT_BRACKET_SIZE,
  RIGHT_BRACKET_PATHS,
  RIGHT_BRACKET_SIZE,
} from "@/components/brand/Brackets";

const WAVE_SECONDS = 5;
const CURSOR_RADIUS = 170;
/** Half the space kept clear for the form. */
const FORM_GAP = 260;
const MAX_DOTS = 16_000;

interface Dot {
  x: number;
  y: number;
  /** How much of a bracket covers this dot, from 0 to 1. */
  shape: number;
  /** Brightness of the plain field here; it fades out behind the form. */
  field: number;
  /** Where this dot is in its own slow flicker. */
  phase: number;
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** Draws the brackets off screen, and returns how much of a point they cover. */
function bracketMask(width: number, height: number): (x: number, y: number) => number {
  const mask = document.createElement("canvas");
  mask.width = width;
  mask.height = height;
  const ctx = mask.getContext("2d", { willReadFrequently: true });
  if (!ctx) return () => 0;

  const size = Math.min(height * 0.68, 620);
  const place = (left: number, box: { height: number }) => {
    const scale = size / box.height;
    ctx.setTransform(scale, 0, 0, scale, left, (height - size) / 2);
    ctx.lineWidth = 50;
  };

  const leftWidth = (size * LEFT_BRACKET_SIZE.width) / LEFT_BRACKET_SIZE.height;
  place(width / 2 - FORM_GAP - leftWidth, LEFT_BRACKET_SIZE);
  for (const path of LEFT_BRACKET_PATHS) ctx.stroke(new Path2D(path));
  for (const y of [77, 759]) {
    ctx.beginPath();
    ctx.arc(387, y, 70, 0, Math.PI * 2);
    ctx.fill();
  }
  place(width / 2 + FORM_GAP, RIGHT_BRACKET_SIZE);
  for (const path of RIGHT_BRACKET_PATHS) ctx.stroke(new Path2D(path));

  const { data } = ctx.getImageData(0, 0, width, height);
  return (x, y) => data[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] / 255;
}

/** Wide screens get the brackets on either side of the form. Phones have no
 * room beside it, so they get plain dots that fade out below the logo. */
function layOutDots(width: number, height: number): Dot[] {
  const wide = width >= 1024;
  const coverage = wide ? bracketMask(width, height) : () => 0;
  const step = Math.max(9, Math.sqrt((width * height) / MAX_DOTS));
  const dots: Dot[] = [];
  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      const shape = coverage(x, y);
      const field = wide
        ? clamp((Math.abs(x - width / 2) - 200) / 260)
        : 2.2 * clamp(1 - y / 260) ** 1.5;
      if (shape > 0 || field > 0) {
        dots.push({ x, y, shape, field, phase: Math.random() * Math.PI * 2 });
      }
    }
  }
  return dots;
}

/**
 * A field of dots that forms the two ends of the Codetopia logo. A wave of
 * light crosses it from left to right, and dots near the cursor light up.
 * People who prefer less motion see a still picture.
 */
export function BracketField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dots: Dot[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let start = 0;
    let last = 0;
    const cursor = { x: 0, y: 0, targetX: 0, targetY: 0, power: 0, targetPower: 0 };

    const paint = (seconds: number) => {
      ctx.clearRect(0, 0, width, height);
      // The wave leans slightly, and starts and ends off screen.
      const travel = width + height * 0.3 + 500;
      const wave = ((seconds % WAVE_SECONDS) / WAVE_SECONDS) * travel - 80;
      const appear = still ? 1 : clamp(seconds / 0.8);

      for (const dot of dots) {
        const behind = wave - (dot.x + dot.y * 0.3);
        // A sharp front edge with a long tail.
        const light = still
          ? 0
          : behind < 0
            ? Math.exp(-(behind * behind) / 1800)
            : Math.exp(-behind / 130);

        let near = 0;
        if (cursor.power > 0.01) {
          const dx = dot.x - cursor.x;
          const dy = dot.y - cursor.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < CURSOR_RADIUS) near = (1 - distance / CURSOR_RADIUS) ** 2 * cursor.power;
        }

        const flicker = still ? 0.5 : 0.5 + 0.5 * Math.sin(seconds * 1.4 + dot.phase);
        const field = dot.field * (0.05 + 0.05 * flicker + 0.12 * light + 0.4 * near);
        const shape = dot.shape * (0.24 + 0.12 * flicker + 0.75 * light + 0.5 * near);
        const alpha = Math.min(1, field + shape) * appear;
        if (alpha < 0.015) continue;

        const side = 1.5 + dot.shape * (1.4 + 1.9 * light) + 1.4 * near;
        ctx.globalAlpha = alpha;
        ctx.fillRect(dot.x - side / 2, dot.y - side / 2, side, side);
      }
    };

    const tick = (now: number) => {
      start ||= now;
      const ease = 1 - Math.exp(-(now - (last || now)) / 90);
      last = now;
      cursor.x += (cursor.targetX - cursor.x) * ease;
      cursor.y += (cursor.targetY - cursor.y) * ease;
      cursor.power += (cursor.targetPower - cursor.power) * ease;
      paint((now - start) / 1000);
      frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.fillStyle = "#fff";
      dots = layOutDots(width, height);
      if (still) paint(0);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const box = canvas.getBoundingClientRect();
      cursor.targetX = event.clientX - box.left;
      cursor.targetY = event.clientY - box.top;
      if (cursor.power < 0.01) {
        cursor.x = cursor.targetX;
        cursor.y = cursor.targetY;
      }
      cursor.targetPower = 1;
    };
    const onLeave = () => {
      cursor.targetPower = 0;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    if (!still) {
      window.addEventListener("pointermove", onMove);
      document.documentElement.addEventListener("pointerleave", onLeave);
      frame = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} className={className} />;
}
