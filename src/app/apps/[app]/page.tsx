"use client";

import { Suspense } from "react";
import { AppOverview } from "@/components/insights/AppOverview";
import { AppPage } from "@/components/insights/AppPage";

export default function AppOverviewPage() {
  return (
    <AppPage>
      {(app) => (
        <Suspense>
          <AppOverview app={app} />
        </Suspense>
      )}
    </AppPage>
  );
}
