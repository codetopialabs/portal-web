"use client";

import { ArrowRight, Award } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { LeftBracket, RightBracket } from "@/components/brand/Brackets";
import { withCloudinaryTransform } from "@/lib/utils";
import { BadgesService } from "@/services/badges.service";
import { useAuthStore } from "@/store/auth.store";
import type { BadgeAward } from "@/types/badges.types";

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

  const close = useCallback(async () => {
    if (!award) return;
    setQueue((items) => items.slice(1));
    await BadgesService.markSeen([award.id]);
  }, [award]);

  useEffect(() => {
    if (!award) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [award, close]);

  if (!award) return null;

  const count = award.badge.awardCount ?? 0;
  const revealed = phase !== "enter";

  const rise = `transition-all duration-500 motion-reduce:transition-none ${
    revealed ? "opacity-100" : "translate-y-3 opacity-0"
  }`;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center overflow-y-auto overflow-x-hidden bg-black px-6 py-10 text-center text-white animate-[fade-in_0.25s_ease-out]"
      role="dialog"
      aria-modal="true"
      aria-label={`Badge earned: ${award.badge.name}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_50%_55%_at_50%_38%,#27272a,transparent)]"
      />
      <div className="relative my-auto flex flex-col items-center">
        <div className="flex items-center gap-4 sm:gap-10">
          <LeftBracket className="h-40 text-zinc-700 sm:h-72" />
          {/* Badge art is mostly black line drawings, so it sits on white. */}
          <div
            className={`relative flex h-32 w-32 shrink-0 items-center justify-center bg-white transition-all duration-700 ease-out motion-reduce:transition-none sm:h-56 sm:w-56 ${
              revealed ? "scale-100 opacity-100" : "scale-50 opacity-0"
            }`}
          >
            {award.badge.imageUrl ? (
              <Image
                src={withCloudinaryTransform(award.badge.imageUrl, "e_trim")}
                alt=""
                fill
                sizes="224px"
                className="object-contain p-4"
              />
            ) : (
              <Award className="h-1/2 w-1/2 text-zinc-950" strokeWidth={1.25} />
            )}
          </div>
          <RightBracket className="h-40 text-zinc-700 sm:h-72" />
        </div>

        <div className={`mt-10 delay-200 sm:mt-14 ${rise}`}>
          <p className="font-mono text-base text-zinc-400">You earned a badge</p>
          <h2 className="mt-2 text-balance font-sans text-5xl font-bold tracking-tighter sm:text-6xl">
            {award.badge.name}
          </h2>
          <p className="mx-auto mt-5 max-w-md font-mono text-base leading-7 text-zinc-300">
            {award.reason || award.badge.description}
          </p>
          <p className="mt-2 font-mono text-sm text-zinc-500">{holderLabel(count)}</p>
        </div>

        <div className={`mt-10 flex flex-wrap justify-center gap-3 delay-300 ${rise}`}>
          <Link
            href="/badges"
            onClick={close}
            className="inline-flex h-11 items-center justify-center gap-2 bg-white px-6 font-mono text-sm font-semibold text-black transition-colors hover:bg-zinc-200"
          >
            See my badges <ArrowRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={close}
            className="h-11 border border-zinc-700 bg-zinc-900 px-6 font-mono text-sm text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white"
          >
            {queue.length > 1 ? `Next (${queue.length - 1} more)` : "Close"}
          </button>
        </div>
      </div>
    </div>
  );
}
