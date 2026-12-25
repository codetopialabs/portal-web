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
  // Events and members load apart, so one still shows when the other fails.
  const members = useCommunityMembers(undefined, {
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
        <CardRow>
          <UpcomingEvents />
          {members.data ? (
            members.data.length > 0 && <JustJoined members={members.data} />
          ) : members.error ? null : (
            <Skeleton className="h-64 w-full lg:w-auto lg:flex-1" />
          )}
        </CardRow>
        {members.data ? (
          <MemberDirectory members={members.data} />
        ) : members.error ? (
          <LoadError what="The members" onRetry={members.refetch} isRetrying={members.isFetching} />
        ) : (
          <div className="grid gap-4 pt-8 md:grid-cols-2" aria-busy="true">
            {["a", "b", "c", "d"].map((key) => (
              <Skeleton key={key} className="h-40 w-full" />
            ))}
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
