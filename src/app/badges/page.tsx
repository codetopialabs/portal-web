"use client";

import { Award, Check, Plus } from "lucide-react";
import Image from "next/image";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { DashboardShell } from "@/components/dashboard/Shell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useFeatureBadges, useMyBadges } from "@/hooks/useBadges";
import { withCloudinaryTransform } from "@/lib/utils";
import type { BadgeAward } from "@/types/badges.types";

const MAX_FEATURED = 3;

// Badge art is mostly black line drawings, so it always sits on white.
function BadgeArt({ award, className }: { award: BadgeAward; className: string }) {
  return (
    <div className={`relative flex shrink-0 items-center justify-center bg-white ${className}`}>
      {award.badge.imageUrl ? (
        <Image
          src={withCloudinaryTransform(award.badge.imageUrl, "e_trim")}
          alt=""
          fill
          sizes="160px"
          className="object-contain p-2"
        />
      ) : (
        <Award className="h-1/2 w-1/2 text-zinc-400" />
      )}
    </div>
  );
}

function FeaturedBadges({ featured }: { featured: BadgeAward[] }) {
  return (
    <section className="bg-black px-6 py-8 text-white sm:px-10 sm:py-10">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-sans text-xl font-bold">On your profile</h2>
        <p className="font-mono text-sm text-zinc-400">
          {featured.length} of {MAX_FEATURED} chosen
        </p>
      </div>
      {featured.length > 0 ? (
        <ul className="mt-8 flex flex-wrap gap-x-10 gap-y-8">
          {featured.map((award) => (
            <li key={award.id} className="w-32 sm:w-40">
              <BadgeArt award={award} className="aspect-square w-full" />
              <p className="mt-3 font-sans text-base font-bold leading-snug">{award.badge.name}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 max-w-lg font-mono text-sm leading-6 text-zinc-400">
          Choose up to three badges from the list below. They're the first ones people see on your
          profile.
        </p>
      )}
    </section>
  );
}

function BadgeRow({
  award,
  isFeatured,
  canFeature,
  isPending,
  onToggle,
}: {
  award: BadgeAward;
  isFeatured: boolean;
  canFeature: boolean;
  isPending: boolean;
  onToggle: () => void;
}) {
  const earned = new Date(award.awardedAt).toLocaleDateString("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <li className="flex flex-col gap-5 py-6 sm:flex-row sm:items-center sm:gap-7">
      <BadgeArt award={award} className="h-20 w-20 border border-zinc-200" />
      <div className="min-w-0 flex-1">
        <h3 className="font-sans text-lg font-bold text-zinc-950">{award.badge.name}</h3>
        <p className="mt-1 max-w-xl font-mono text-sm leading-6 text-zinc-600">
          {award.badge.description}
        </p>
        {award.reason && (
          <p className="mt-1 max-w-xl font-mono text-sm leading-6 text-zinc-500">
            Why you got it: {award.reason}
          </p>
        )}
        <p className="mt-2 font-mono text-sm text-zinc-500">Earned {earned}</p>
      </div>
      <div className="shrink-0">
        {!award.badge.isPublic ? (
          <p className="font-mono text-sm text-zinc-500">Only you can see this</p>
        ) : (
          <Button
            type="button"
            variant={isFeatured ? "default" : "outline"}
            aria-pressed={isFeatured}
            disabled={isPending || (!isFeatured && !canFeature)}
            title={!isFeatured && !canFeature ? "Remove one from your profile first" : undefined}
            onClick={onToggle}
            className="h-10 rounded-none px-4 font-mono text-sm font-medium"
          >
            {isFeatured ? <Check className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />}
            {isFeatured ? "On your profile" : "Show on profile"}
          </Button>
        )}
      </div>
    </li>
  );
}

function BadgesContent() {
  const { data: awards = [], isLoading, isError } = useMyBadges();
  const feature = useFeatureBadges();
  const earned = awards
    .filter((award) => !award.isRevoked)
    .sort((a, b) => new Date(b.awardedAt).getTime() - new Date(a.awardedAt).getTime());
  const featured = earned
    .filter((award) => award.featuredRank !== null)
    .sort((a, b) => (a.featuredRank ?? 0) - (b.featuredRank ?? 0));

  function toggle(id: string) {
    const ids = featured.map((award) => award.id);
    feature.mutate(
      ids.includes(id)
        ? ids.filter((awardId) => awardId !== id)
        : [...ids, id].slice(0, MAX_FEATURED)
    );
  }

  return (
    <DashboardShell>
      <div className="mx-auto max-w-5xl space-y-10 pb-20">
        <header>
          <p className="font-mono text-xs font-medium text-zinc-400">My Growth</p>
          <h1 className="mt-2 font-sans text-4xl font-bold tracking-tight text-zinc-950">Badges</h1>
          <p className="mt-2 max-w-2xl font-mono text-base leading-7 text-zinc-500">
            What you've been recognised for in the community.
          </p>
        </header>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-56 w-full rounded-none" />
            <Skeleton className="h-28 w-full rounded-none" />
            <Skeleton className="h-28 w-full rounded-none" />
          </div>
        ) : isError ? (
          <p className="font-mono text-sm text-red-600">
            Your badges could not be loaded. Please refresh and try again.
          </p>
        ) : earned.length === 0 ? (
          <EmptyState illustration="growing" title="Your first badge is on its way">
            Keep contributing, learning and showing up. When you reach a milestone, the badge for it
            appears here.
          </EmptyState>
        ) : (
          <>
            <FeaturedBadges featured={featured} />
            <section>
              <h2 className="font-sans text-xl font-bold text-zinc-950">
                {earned.length === 1 ? "1 badge earned" : `${earned.length} badges earned`}
              </h2>
              <ul className="mt-4 divide-y divide-zinc-200 border-y border-zinc-200">
                {earned.map((award) => (
                  <BadgeRow
                    key={award.id}
                    award={award}
                    isFeatured={award.featuredRank !== null}
                    canFeature={featured.length < MAX_FEATURED}
                    isPending={feature.isPending}
                    onToggle={() => toggle(award.id)}
                  />
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
    </DashboardShell>
  );
}

export default function BadgesPage() {
  return (
    <RouteGuard permission="authenticated">
      <BadgesContent />
    </RouteGuard>
  );
}
