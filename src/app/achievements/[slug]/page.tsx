"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { BadgeArt } from "@/components/badges/BadgeArt";
import { PinBadge } from "@/components/badges/PinBadge";
import { LeftBracket, RightBracket } from "@/components/brand/Brackets";
import { DashboardShell } from "@/components/dashboard/Shell";
import { Button } from "@/components/ui/button";
import { EmptyState, LoadError } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useBadgeHolders, useMyBadges } from "@/hooks/useBadges";
import { formatDate, getAvatarUrl } from "@/lib/utils";
import type { BadgeAward } from "@/types/badges.types";

function Holders({ slug }: { slug: string }) {
  const holders = useBadgeHolders(slug);
  if (holders.isError)
    return (
      <LoadError
        what="The other members"
        onRetry={holders.refetch}
        isRetrying={holders.isFetching}
        compact
      />
    );
  if (!holders.data) return <Skeleton aria-busy className="h-40 w-full rounded-none" />;

  return (
    <section>
      <h2 className="font-sans text-2xl font-bold tracking-tight text-zinc-950">
        {holders.data.length > 0 ? "Who else has it" : "You're the only one with it so far"}
      </h2>
      {holders.data.length > 0 && (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {holders.data.map(({ username, fullName, profilePictureUrl }) => (
            <li key={username}>
              <Link
                href={`/@${username}`}
                className="flex items-center gap-3 border border-zinc-200 bg-white p-3 transition-colors hover:border-zinc-950"
              >
                {/* biome-ignore lint/performance/noImgElement: user-provided image */}
                <img
                  src={getAvatarUrl(profilePictureUrl, fullName)}
                  alt=""
                  loading="lazy"
                  className="h-12 w-12 shrink-0 bg-grey-100 object-cover"
                />
                <span className="min-w-0">
                  <span className="block truncate font-sans text-base font-bold text-zinc-950">
                    {fullName}
                  </span>
                  <span className="block truncate font-mono text-sm text-zinc-500">
                    @{username}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function BadgeDetail({ award }: { award: BadgeAward }) {
  const { badge, reason, awardedAt } = award;
  return (
    <>
      <div className="flex flex-col gap-9 bg-black px-6 py-9 text-white sm:px-10 sm:py-12 lg:flex-row lg:items-center lg:gap-14">
        <div className="flex shrink-0 items-center gap-4 sm:gap-6">
          <LeftBracket className="h-36 text-zinc-600 sm:h-52" />
          <BadgeArt
            imageUrl={badge.imageUrl}
            size={176}
            className="h-32 w-32 p-3 sm:h-44 sm:w-44"
          />
          <RightBracket className="h-36 text-zinc-600 sm:h-52" />
        </div>
        <div className="min-w-0">
          <h1 className="text-balance font-sans text-4xl font-bold tracking-tighter sm:text-5xl">
            {badge.name}
          </h1>
          <p className="mt-3 max-w-xl font-mono text-base leading-7 text-zinc-300">
            {badge.description}
          </p>
          {reason && (
            <p className="mt-2 max-w-xl font-mono text-base leading-7 text-zinc-400">
              Why you got it: {reason}
            </p>
          )}
          <p className="mt-2 font-mono text-sm text-zinc-500">Earned {formatDate(awardedAt)}</p>
          <PinBadge
            award={award}
            full
            className={badge.isPublic ? "mt-6 border-white" : "mt-6 text-zinc-300"}
          />
        </div>
      </div>
      {badge.isPublic && <Holders slug={badge.slug} />}
    </>
  );
}

function BadgeContent() {
  const { slug } = useParams<{ slug: string }>();
  const { data: awards, isError, isFetching, refetch } = useMyBadges();
  const award = awards?.find(({ badge }) => badge.slug === slug);

  if (award) return <BadgeDetail award={award} />;
  if (awards)
    return (
      <EmptyState
        illustration="wrong-way"
        headingLevel="h1"
        title="You don't have this badge"
        actions={
          <Button asChild className="h-11 px-6 font-mono">
            <Link href="/achievements">See what you've earned</Link>
          </Button>
        }
      >
        The address may be wrong, or the badge was taken back.
      </EmptyState>
    );
  if (isError) return <LoadError what="This badge" onRetry={refetch} isRetrying={isFetching} />;
  return <Skeleton aria-busy className="h-80 w-full rounded-none" />;
}

export default function BadgePage() {
  return (
    <RouteGuard permission="authenticated">
      <DashboardShell>
        <div className="mx-auto w-full max-w-6xl space-y-10 pb-16">
          <BadgeContent />
        </div>
      </DashboardShell>
    </RouteGuard>
  );
}
