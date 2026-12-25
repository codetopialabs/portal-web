"use client";

import type React from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import type { AppSlug, PortalApp } from "@/data/apps";
import { useInsights } from "@/hooks/useInsights";
import type { InsightsByApp } from "@/types/insights.types";
import { DeveloperOverview } from "./DeveloperOverview";
import { GrowthOverview } from "./GrowthOverview";
import { MembersOverview } from "./MembersOverview";
import { MessagesOverview } from "./MessagesOverview";
import { TeamsOverview } from "./TeamsOverview";

const OVERVIEWS: { [App in AppSlug]: React.ComponentType<{ data: InsightsByApp[App] }> } = {
  members: MembersOverview,
  teams: TeamsOverview,
  growth: GrowthOverview,
  messages: MessagesOverview,
  developer: DeveloperOverview,
};

export function AppOverview({ app }: { app: PortalApp }) {
  return <Numbers key={app.slug} slug={app.slug} />;
}

function Numbers<App extends AppSlug>({ slug }: { slug: App }) {
  const { data, isError, refetch, isFetching } = useInsights(slug);

  if (data) {
    const Overview = OVERVIEWS[slug] as React.ComponentType<{ data: InsightsByApp[App] }>;
    return <Overview data={data as InsightsByApp[App]} />;
  }
  if (isError) {
    return (
      <EmptyState
        illustration="oops"
        title="The numbers didn't load"
        actions={
          <Button onClick={() => refetch()} disabled={isFetching} className="h-11 px-6 font-mono">
            {isFetching ? "Trying…" : "Try again"}
          </Button>
        }
      >
        Something went wrong on our side. The rest of the app still works from the menu.
      </EmptyState>
    );
  }
  return (
    <div className="space-y-12" aria-busy="true">
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-56 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
