"use client";

import { useState } from "react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { ContributionQueue } from "@/components/community-teams/ContributionQueue";
import { Roster } from "@/components/community-teams/Roster";
import { DashboardShell } from "@/components/dashboard/Shell";
import { Combobox } from "@/components/ui/combobox";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyLedTeams } from "@/hooks/useCommunityTeams";
import { useFeature } from "@/hooks/useFeatures";
import { usePermission } from "@/hooks/usePermission";

// Teams v2: a lead's or deputy's view of their own team's roster.

function MyTeamContent() {
  const teamsV2 = useFeature("teamsV2");
  const { teams, isLoading } = useMyLedTeams();
  const fullAccess = usePermission("community_teams.edit_roster");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const team = teams.find((t) => t.slug === selectedSlug) ?? teams[0];

  return (
    <DashboardShell>
      <div className="w-full max-w-none space-y-6 pb-20">
        <div className="flex flex-col gap-4 border-b border-grey-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs font-medium text-text-muted">Workspace</p>
            <h1 className="mt-2 font-sans text-4xl font-bold tracking-tight text-text-primary">
              My Team
            </h1>
            <p className="mt-2 max-w-2xl font-mono text-sm leading-6 text-text-tertiary">
              Your roster: who is active, who needs a check-in, and who holds which role. Members
              flagged Stale have not checked in for 60 days.
            </p>
          </div>
          {teams.length > 1 && (
            <Combobox
              aria-label="Team"
              value={team?.slug}
              onValueChange={setSelectedSlug}
              options={teams.map((t) => ({ value: t.slug, label: t.name }))}
              className="sm:w-64"
            />
          )}
        </div>

        {!teamsV2 || (!isLoading && teams.length === 0) ? (
          <EmptyState
            illustration="waiting"
            title={teamsV2 ? "You are not leading a team" : "Not available yet"}
          >
            {teamsV2
              ? "This page is for team leads and deputies. Ask the Community Lead if you should be one."
              : "The new team structure has not been switched on."}
          </EmptyState>
        ) : isLoading || !team ? (
          <Skeleton className="h-64 w-full rounded-none" />
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 font-mono text-xs text-text-tertiary">
              <span className="font-sans text-lg font-bold text-text-primary">{team.name}</span>
              <span>Lead: {team.lead?.fullName ?? "Open"}</span>
              <span>Deputy: {team.deputy?.fullName ?? "Not named"}</span>
              <span>Needs {team.minActiveMembers} active</span>
            </div>
            <Roster team={team} fullAccess={fullAccess} />
            <ContributionQueue slug={team.slug} teamName={team.name} />
          </>
        )}
      </div>
    </DashboardShell>
  );
}

export default function MyTeamPage() {
  return (
    <RouteGuard permission="authenticated">
      <MyTeamContent />
    </RouteGuard>
  );
}
