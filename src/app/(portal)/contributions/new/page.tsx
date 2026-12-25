"use client";

import { RouteGuard } from "@/components/auth/RouteGuard";
import { ContributionForm } from "@/components/community-teams/ContributionForm";
import { DashboardShell } from "@/components/dashboard/Shell";
import { FormPage } from "@/components/forms/FormPage";
import { useFeature } from "@/hooks/useFeatures";
import { useUserStore } from "@/store/user.store";

function NewContribution() {
  const teamsV2 = useFeature("teamsV2");
  const primaryTeam = useUserStore((s) => s.profile?.primaryTeam?.slug);

  return (
    <DashboardShell>
      <FormPage
        backHref="/contributions"
        backLabel="Contributions"
        title="Submit a contribution"
        description="Tell your team's lead what you did, and link to it so they can review it."
      >
        {teamsV2 ? (
          <ContributionForm defaultTeam={primaryTeam} />
        ) : (
          <p className="font-mono text-sm text-zinc-500">
            The new team structure has not been switched on yet.
          </p>
        )}
      </FormPage>
    </DashboardShell>
  );
}

export default function NewContributionPage() {
  return (
    <RouteGuard permission="authenticated">
      <NewContribution />
    </RouteGuard>
  );
}
