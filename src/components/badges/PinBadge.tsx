"use client";

import { Lock, Pin } from "lucide-react";
import { MAX_PINNED, usePinBadge } from "@/hooks/useBadges";
import { cn } from "@/lib/utils";
import type { BadgeAward } from "@/types/badges.types";

/** Puts a badge on the member's profile, or takes it off. */
export function PinBadge({
  award,
  full = false,
  className,
}: {
  award: BadgeAward;
  /** Always say what it does, instead of only showing the pin. */
  full?: boolean;
  className?: string;
}) {
  const { pin, isPending, isFull } = usePinBadge();
  const isPinned = award.featuredRank !== null;
  const { name, isPublic } = award.badge;

  if (!isPublic)
    return (
      <span
        className={cn("flex h-10 items-center gap-1.5 font-mono text-sm text-zinc-500", className)}
        title="This badge doesn't show on your profile"
      >
        <Lock aria-hidden className="h-3.5 w-3.5" />
        Only you see this
      </span>
    );

  const isBlocked = isFull && !isPinned;
  const label = isPinned ? "On your profile" : "Pin to your profile";
  return (
    <button
      type="button"
      aria-pressed={isPinned}
      aria-label={full ? undefined : `${name}: ${label}`}
      title={
        isBlocked
          ? `You've pinned ${MAX_PINNED} already. Take one off first.`
          : isPinned
            ? "Take off your profile"
            : label
      }
      disabled={isPending || isBlocked}
      onClick={() => pin(award.id)}
      className={cn(
        "flex h-10 items-center justify-center gap-2 border font-mono text-sm outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-current",
        full ? "px-5" : isPinned ? "px-3" : "w-10",
        isPinned
          ? "border-zinc-950 bg-zinc-950 text-white hover:bg-zinc-700"
          : "border-zinc-300 bg-white text-zinc-600 hover:border-zinc-950 hover:text-zinc-950 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:text-zinc-300",
        className
      )}
    >
      <Pin aria-hidden className={cn("h-4 w-4", isPinned && "fill-current")} />
      {full ? label : isPinned && <span className="hidden sm:inline">Pinned</span>}
    </button>
  );
}
