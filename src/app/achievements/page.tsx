"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { MyBadges } from "@/components/achievements/MyBadges";
import { MyCertificates } from "@/components/achievements/MyCertificates";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { DashboardShell } from "@/components/dashboard/Shell";
import { EmptyState, LoadError } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyBadges } from "@/hooks/useBadges";
import { useMyCertificates } from "@/hooks/useCertificates";

/** Loads and fails on its own, so one never hides the other. */
function Part<T>({
  query,
  what,
  children,
}: {
  query: UseQueryResult<T>;
  what: string;
  children: (data: T) => ReactNode;
}) {
  if (query.data !== undefined) return children(query.data);
  if (query.isError)
    return <LoadError what={what} onRetry={query.refetch} isRetrying={query.isFetching} compact />;
  return <Skeleton aria-busy className="h-72 w-full rounded-none" />;
}

function Achievements() {
  const certificates = useMyCertificates();
  const badges = useMyBadges();

  if (certificates.data?.length === 0 && badges.data?.length === 0)
    return (
      <EmptyState illustration="growing" title="Your first one is on its way">
        Keep learning, contributing and showing up. Badges and certificates you earn appear here.
      </EmptyState>
    );

  return (
    <>
      <Part query={certificates} what="Your certificates">
        {(data) => <MyCertificates certificates={data} />}
      </Part>
      <Part query={badges} what="Your badges">
        {(data) => <MyBadges awards={data} />}
      </Part>
    </>
  );
}

export default function AchievementsPage() {
  return (
    <RouteGuard permission="authenticated">
      <DashboardShell>
        <div className="mx-auto w-full max-w-6xl space-y-12 pb-16">
          <header>
            <h1 className="font-sans text-4xl font-bold tracking-tight text-zinc-950">
              Achievements
            </h1>
            <p className="mt-1.5 font-mono text-base text-zinc-500">
              Everything you've earned in the community.
            </p>
          </header>
          <Achievements />
        </div>
      </DashboardShell>
    </RouteGuard>
  );
}
