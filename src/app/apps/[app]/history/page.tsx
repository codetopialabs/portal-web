"use client";

import { Suspense } from "react";
import { AppHistory } from "@/components/insights/AppHistory";
import { AppPage } from "@/components/insights/AppPage";

export default function AppHistoryPage() {
  return (
    <AppPage title="History" description="How the numbers changed over time. Pick any period.">
      {(app) => (
        <Suspense>
          <AppHistory app={app} />
        </Suspense>
      )}
    </AppPage>
  );
}
