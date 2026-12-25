"use client";

import Link from "next/link";
import { BadgeArt } from "@/components/badges/BadgeArt";
import { PinBadge } from "@/components/badges/PinBadge";
import { MAX_PINNED } from "@/hooks/useBadges";
import { formatDate } from "@/lib/utils";
import type { BadgeAward } from "@/types/badges.types";
import { AchievementSection } from "./AchievementSection";

function BadgeTile({ award }: { award: BadgeAward }) {
  return (
    <li className="group relative flex flex-col border border-zinc-200 bg-white transition-colors focus-within:border-zinc-950 hover:border-zinc-950">
      <BadgeArt
        imageUrl={award.badge.imageUrl}
        size={200}
        className="aspect-square w-full px-8 pb-2 pt-12 sm:px-12"
      />
      <div className="px-4 pb-4 sm:px-5 sm:pb-5">
        <h3 className="line-clamp-2 font-sans text-base font-bold leading-snug tracking-tight text-zinc-950 group-hover:underline group-hover:underline-offset-4 sm:text-lg">
          <Link
            href={`/achievements/${award.badge.slug}`}
            className="outline-none after:absolute after:inset-0"
          >
            {award.badge.name}
          </Link>
        </h3>
        <p className="mt-1 font-mono text-sm text-zinc-500">{formatDate(award.awardedAt)}</p>
      </div>
      <PinBadge award={award} className="absolute right-2 top-2" />
    </li>
  );
}

export function MyBadges({ awards }: { awards: BadgeAward[] }) {
  // The pinned ones in their order, then the newest.
  const earned = [...awards].sort(
    (a, b) =>
      (a.featuredRank ?? MAX_PINNED + 1) - (b.featuredRank ?? MAX_PINNED + 1) ||
      b.awardedAt.localeCompare(a.awardedAt)
  );
  const pinned = earned.filter((award) => award.featuredRank !== null).length;

  return (
    <AchievementSection
      title="Badges"
      count={earned.length}
      note={
        earned.length > 0
          ? `${pinned} of ${MAX_PINNED} pinned. People see your pinned badges first on your profile.`
          : "None yet. You earn them for things like finishing your profile and sending reflections."
      }
    >
      {earned.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {earned.map((award) => (
            <BadgeTile key={award.id} award={award} />
          ))}
        </ul>
      )}
    </AchievementSection>
  );
}
