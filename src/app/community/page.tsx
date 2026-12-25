"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { MemberDirectory } from "@/components/community/member-directory";
import { DashboardShell } from "@/components/dashboard/Shell";
import { useCommunityMembers } from "@/hooks/useCommunityMembers";

function CommunityContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    data: members = [],
    isLoading,
    error,
  } = useCommunityMembers(undefined, { onboardedOnly: true, excludeFlagged: true });

  function handleRoleFilterChange(role: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (role === "all") {
      params.delete("role");
    } else {
      params.set("role", role);
    }

    router.replace(`?${params.toString()}`, { scroll: false });
  }

  const memberLoadError = error ? ((error as Error)?.message ?? "Unable to load members.") : null;

  return (
    <DashboardShell>
      <div className="mx-auto max-w-7xl space-y-8 pb-20">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs font-medium text-zinc-400">Discover</p>
            <h1 className="mt-2 font-sans text-4xl font-bold tracking-tight text-zinc-950">
              Community
            </h1>
          </div>
        </div>

        <MemberDirectory
          members={members}
          isLoading={isLoading}
          error={memberLoadError}
          initialRoleFilter={searchParams.get("role") || "all"}
          onRoleFilterChange={handleRoleFilterChange}
        />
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
