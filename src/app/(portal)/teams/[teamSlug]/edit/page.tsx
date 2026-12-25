"use client";

import { useParams } from "next/navigation";
import { PermissionDenied } from "@/components/auth/PermissionDenied";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { DashboardShell } from "@/components/dashboard/Shell";
import { FormPage } from "@/components/forms/FormPage";
import { EditTeamForm } from "@/components/teams/EditTeamForm";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyMembership, useTeam } from "@/hooks/useTeams";

function EditTeam() {
  const { teamSlug } = useParams<{ teamSlug: string }>();
  const { data: team, isError } = useTeam(teamSlug);
  const { data: membership, isLoading: membershipLoading } = useMyMembership(teamSlug);

  if (!membershipLoading && membership?.role !== "owner" && membership?.role !== "lead") {
    return <PermissionDenied />;
  }

  return (
    <DashboardShell>
      <FormPage backHref={`/teams/${teamSlug}`} backLabel={team?.name ?? "Team"} title="Edit team">
        {isError ? (
          <p className="font-mono text-sm text-red-600">This team could not be loaded.</p>
        ) : team && membership ? (
          <EditTeamForm key={team.id} team={team} />
        ) : (
          <Skeleton className="h-96 w-full rounded-none" />
        )}
      </FormPage>
    </DashboardShell>
  );
}

export default function EditTeamPage() {
  return (
    <RouteGuard>
      <EditTeam />
    </RouteGuard>
  );
}
