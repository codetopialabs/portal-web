"use client";

import { useParams } from "next/navigation";
import type React from "react";
import { PermissionDenied } from "@/components/auth/PermissionDenied";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { DashboardShell } from "@/components/dashboard/Shell";
import type { PortalApp } from "@/data/apps";
import { useApps } from "@/hooks/useApps";

/** The frame around the pages at /apps/<app>, for members who can use that app. */
export function AppPage(props: {
  title?: string;
  description?: string;
  children: (app: PortalApp) => React.ReactNode;
}) {
  return (
    <RouteGuard permission="authenticated">
      <CurrentApp {...props} />
    </RouteGuard>
  );
}

function CurrentApp({ title, description, children }: React.ComponentProps<typeof AppPage>) {
  const { app: slug } = useParams<{ app: string }>();
  const app = useApps().find((candidate) => candidate.slug === slug);
  if (!app) return <PermissionDenied />;
  return (
    <DashboardShell plain>
      <div className="mx-auto max-w-[1040px] space-y-[52px] pb-20 pt-1">
        <header>
          <h1 className="font-sans text-[32px] font-bold leading-tight tracking-tight text-zinc-950 sm:text-[38px]">
            {title ?? app.name}
          </h1>
          <p className="mt-2 max-w-[70ch] font-mono text-[15px] text-zinc-500">
            {description ?? app.overview}
          </p>
        </header>
        {children(app)}
      </div>
    </DashboardShell>
  );
}
