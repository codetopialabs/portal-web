"use client";

import { Suspense } from "react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { JustJoined } from "@/components/community/JustJoined";
import { MemberDirectory } from "@/components/community/member-directory";
import { UpcomingEvents } from "@/components/community/UpcomingEvents";
import { DashboardShell } from "@/components/dashboard/Shell";
import { CardRow } from "@/components/home/Card";
import { LoadError } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useCommunityMembers } from "@/hooks/useCommunityMembers";

function CommunityContent() {
  const { data, isFetching, error, refetch } = useCommunityMembers(undefined, {
    onboardedOnly: true,
    excludeFlagged: true,
  });

  return (
    <DashboardShell>
      <div className="mx-auto w-full max-w-6xl space-y-4 pb-16">
        <header className="pb-3">
          <h1 className="font-sans text-4xl font-bold tracking-tight text-zinc-950">Community</h1>
          <p className="mt-1.5 font-mono text-base text-zinc-500">
            Meet the people here, and see what is coming up.
          </p>
        </header>
        {data ? (
          <>
            <CardRow>
              <UpcomingEvents />
              {data.length > 0 && <JustJoined members={data} />}
            </CardRow>
            <MemberDirectory members={data} />
          </>
        ) : error ? (
          <LoadError what="The members" onRetry={refetch} isRetrying={isFetching} />
        ) : (
          <div className="grid gap-4 lg:grid-cols-3" aria-busy="true">
            <Skeleton className="h-72 w-full lg:col-span-2" />
            <Skeleton className="h-72 w-full" />
            <Skeleton className="h-44 w-full" />
            <Skeleton className="h-44 w-full" />
            <Skeleton className="h-44 w-full" />
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

export default function CommunityPage() {
  return (
    <RouteGuard permission="authenticated">
      <Suspense fallback={null}>
        <CommunityContent />
      </Suspense>
    </RouteGuard>
  );
}
