"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { DashboardShell } from "@/components/dashboard/Shell";
import { EmptyState } from "@/components/ui/empty-state";
import { appHome } from "@/data/apps";
import { useApps } from "@/hooks/useApps";

function AppList() {
  const apps = useApps();

  if (apps.length === 0) {
    return (
      <EmptyState illustration="waiting" title="No apps yet">
        Apps are for people who help run the community. When you get a role that needs one, it
        appears here.
      </EmptyState>
    );
  }

  return (
    <ul className="divide-y divide-zinc-200 border-y border-zinc-200">
      {apps.map((app) => (
        <li key={app.name} className="grid gap-4 py-7 md:grid-cols-[1fr_1.2fr] md:gap-12">
          <div className="flex items-start gap-4">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center text-white"
              style={{ backgroundColor: app.color }}
            >
              <app.icon className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-sans text-xl font-bold">
                <Link
                  href={appHome(app)}
                  className="group inline-flex items-center gap-2 text-zinc-950 hover:underline hover:underline-offset-4"
                >
                  {app.name}
                  <ArrowRight className="h-4 w-4 text-zinc-400 transition-transform group-hover:translate-x-1 group-hover:text-zinc-950" />
                </Link>
              </h2>
              <p className="mt-1 font-mono text-sm leading-relaxed text-zinc-500">
                {app.description}
              </p>
            </div>
          </div>
          <ul className="flex flex-wrap content-start gap-x-6 gap-y-3 pl-14 md:pl-0 md:pt-1">
            {app.groups
              .flatMap((group) => group.items)
              .map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="font-mono text-sm text-zinc-700 underline decoration-zinc-300 underline-offset-4 hover:text-zinc-950 hover:decoration-zinc-950"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

export default function AppsPage() {
  return (
    <RouteGuard permission="authenticated">
      <DashboardShell>
        <div className="mx-auto max-w-7xl space-y-10 pb-20">
          <div>
            <p className="font-mono text-xs font-medium text-zinc-400">Manage</p>
            <h1 className="mt-2 font-sans text-4xl font-bold tracking-tight text-zinc-950">Apps</h1>
            <p className="mt-2 max-w-2xl font-mono text-base leading-7 text-zinc-500">
              The tools you can use to help run the community.
            </p>
          </div>
          <AppList />
        </div>
      </DashboardShell>
    </RouteGuard>
  );
}
