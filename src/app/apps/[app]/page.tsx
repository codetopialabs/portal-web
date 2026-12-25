"use client";

import { AppOverview } from "@/components/insights/AppOverview";
import { AppPage } from "@/components/insights/AppPage";

export default function AppOverviewPage() {
  return <AppPage>{(app) => <AppOverview app={app} />}</AppPage>;
}
