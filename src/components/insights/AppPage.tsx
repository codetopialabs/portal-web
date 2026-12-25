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
    <DashboardShell>
      <div
        className="mx-auto max-w-6xl space-y-12 pb-20"
        style={{ "--app": app.color } as React.CSSProperties}
      >
        <header className="flex items-start gap-4">
          <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center bg-[var(--app)] text-white">
            <app.icon className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-sans text-4xl font-bold tracking-tight text-zinc-950">
              {title ?? app.name}
            </h1>
            <p className="mt-1 font-mono text-base text-zinc-500">
              {description ?? app.description}
            </p>
          </div>
        </header>
        {children(app)}
      </div>
    </DashboardShell>
  );
}
