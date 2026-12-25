"use client";

import { ArrowRight, Award } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BadgesService } from "@/services/badges.service";
import { useAuthStore } from "@/store/auth.store";
import type { BadgeAward } from "@/types/badges.types";

function Confetti() {
  const pieces = Array.from({ length: 50 }, (_, i) => {
    const left = Math.random() * 100;
    const delay = Math.random() * 0.5;
    const duration = 2 + Math.random() * 1.5;
    const rotation = Math.random() * 720 - 360;
    const color = ["#FFFFFF", "#D4D4D8", "#71717A"][i % 3];
    const size = 4 + Math.random() * 5;
    const drift = (Math.random() - 0.5) * 60;
    return { id: i, left, delay, duration, rotation, color, size, drift };
  });

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="absolute top-0 block animate-[confetti-fall_var(--dur)_ease-out_var(--delay)_forwards] opacity-0"
          style={
            {
              left: `${p.left}%`,
              "--delay": `${p.delay}s`,
              "--dur": `${p.duration}s`,
              "--rotation": `${p.rotation}deg`,
              "--drift": `${p.drift}px`,
              width: `${p.size}px`,
              height: `${p.size * (Math.random() > 0.5 ? 2.5 : 1)}px`,
              backgroundColor: p.color,
              borderRadius: Math.random() > 0.5 ? "50%" : "1px",
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

function holderLabel(count: number): string {
  if (count <= 1) return "You're the first to earn it.";
  if (count <= 5) return `Only ${count} members have it.`;
  return `${count} members have it.`;
}

export function BadgeCelebration() {
  const session = useAuthStore((state) => state.session);
  const [queue, setQueue] = useState<BadgeAward[]>([]);
  const [phase, setPhase] = useState<"enter" | "reveal" | "idle">("enter");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fetchedRef = useRef(false);

  const fetchPending = useCallback(async () => {
    if (!session?.accessToken) return;
    try {
      const pending = await BadgesService.pending();
      if (pending.length > 0) {
        setQueue((prev) => {
          const ids = new Set(prev.map((a) => a.id));
          const fresh = pending.filter((a) => !ids.has(a.id));
          return fresh.length > 0 ? [...prev, ...fresh] : prev;
        });
      }
    } catch {
      /* silent */
    }
  }, [session?.accessToken]);

  useEffect(() => {
    if (!session?.accessToken) return;
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      fetchPending();
    }
    intervalRef.current = setInterval(fetchPending, 30_000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [session?.accessToken, fetchPending]);

  const award = queue[0];

  useEffect(() => {
    if (!award) return;
    setPhase("enter");
    const t1 = setTimeout(() => setPhase("reveal"), 300);
    const t2 = setTimeout(() => setPhase("idle"), 900);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [award?.id, award]);

  const close = async () => {
    if (!award) return;
    setQueue((items) => items.slice(1));
    await BadgesService.markSeen([award.id]);
  };

  if (!award) return null;

  const count = award.badge.awardCount ?? 0;
  const revealed = phase !== "enter";

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: backdrop overlay closes dialog on click — keyboard users use the Escape key handler on the inner dialog
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-black/85 backdrop-blur-sm animate-[fade-in_0.25s_ease-out] p-4"
      onClick={close}
      role="presentation"
    >
      <Confetti />

      <div
        className="relative w-full max-w-md"
        role="dialog"
        aria-modal="true"
        aria-label={`Badge earned: ${award.badge.name}`}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.key === "Escape" && close()}
      >
        <div className="border border-zinc-700 bg-black p-8 text-white sm:p-10">
          {/* Badge art is mostly black line drawings, so it sits on white. */}
          <div
            className={`relative flex h-40 w-40 items-center justify-center bg-white transition-all duration-500 ${
              revealed ? "scale-100 opacity-100" : "scale-75 opacity-0"
            }`}
          >
            {award.badge.imageUrl ? (
              <Image
                src={award.badge.imageUrl}
                alt=""
                fill
                sizes="160px"
                className="object-contain p-3"
              />
            ) : (
              <Award className="h-16 w-16 text-zinc-400" />
            )}
          </div>
          <div
            className={`transition-all delay-100 duration-500 ${
              revealed ? "opacity-100" : "translate-y-2 opacity-0"
            }`}
          >
            <p className="mt-8 font-mono text-sm text-zinc-400">You earned a badge</p>
            <h2 className="mt-1 font-sans text-3xl font-bold tracking-tight">{award.badge.name}</h2>
            <p className="mt-3 font-mono text-sm leading-6 text-zinc-300">
              {award.reason || award.badge.description}
            </p>
            <p className="mt-3 font-mono text-sm text-zinc-500">{holderLabel(count)}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/badges"
                onClick={close}
                className="inline-flex h-11 items-center justify-center gap-2 bg-white px-5 font-mono text-sm font-medium text-black hover:bg-zinc-200"
              >
                See my badges <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={close}
                className="h-11 border border-zinc-700 px-5 font-mono text-sm text-zinc-300 hover:border-white hover:text-white"
              >
                {queue.length > 1 ? `Next (${queue.length - 1} more)` : "Close"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
