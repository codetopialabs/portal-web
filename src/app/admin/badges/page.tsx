"use client";

import { Award, Plus, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminBadges } from "@/hooks/useBadges";
import { usePermission } from "@/hooks/usePermission";
import type { Badge } from "@/types/badges.types";

const STATUS_LABELS: Record<Badge["status"], string> = {
  active: "Active",
  draft: "Draft",
  archived: "Archived",
};

function BadgeAdminContent() {
  const { data: badges = [], isLoading } = useAdminBadges();
  const canCreate = usePermission("badges.create");
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () =>
      badges.filter((badge) =>
        `${badge.name} ${badge.description}`.toLowerCase().includes(search.toLowerCase())
      ),
    [badges, search]
  );

  const stats = useMemo(
    () => ({
      total: badges.length,
      active: badges.filter((b) => b.status === "active").length,
      awards: badges.reduce((sum, b) => sum + b.awardCount, 0),
    }),
    [badges]
  );

  return (
    <div className="pb-20 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-zinc-200 pb-6">
        <div>
          <p className="font-mono text-xs font-medium text-zinc-400">Recognition system</p>
          <h1 className="mt-1 font-sans text-4xl font-bold tracking-tight text-zinc-950">Badges</h1>
          <p className="mt-2 max-w-xl font-mono text-xs leading-6 text-zinc-500">
            Design achievements, build precise award rules, and recognise member progress
            automatically.
          </p>
        </div>
        {canCreate && (
          <Button asChild className="h-9 rounded-none font-mono text-xs font-bold">
            <Link href="/admin/badges/new">
              <Plus className="h-4 w-4" /> Create badge
            </Link>
          </Button>
        )}
      </div>

      {/* Stats */}
      <section className="grid border border-zinc-200 bg-white sm:grid-cols-3">
        {[
          { label: "Total badges", value: stats.total },
          { label: "Active", value: stats.active },
          { label: "Awards issued", value: stats.awards },
        ].map((stat, index) => (
          <div
            key={stat.label}
            className={`p-5 ${index ? "border-t border-zinc-200 sm:border-l sm:border-t-0" : ""}`}
          >
            <p className="font-mono text-[10px] font-black uppercase tracking-widest text-zinc-400">
              {stat.label}
            </p>
            <p className="mt-2 font-sans text-3xl font-black text-zinc-950">
              {isLoading ? "—" : stat.value}
            </p>
          </div>
        ))}
      </section>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search badges…"
          className="h-9 rounded-none pl-9 font-mono text-xs"
        />
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-24 w-full rounded-none" />
          ))}
        </div>
      ) : filtered.length ? (
        <ul className="divide-y divide-zinc-200 border-y border-zinc-200">
          {filtered.map((badge) => (
            <li key={badge.id}>
              <Link
                href={`/admin/badges/${badge.slug}/edit`}
                className="group flex items-center gap-5 py-5 sm:gap-7"
              >
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center border border-zinc-200 bg-white transition-colors group-hover:border-zinc-950">
                  {badge.imageUrl ? (
                    <Image src={badge.imageUrl} alt="" fill className="object-contain p-2" />
                  ) : (
                    <Award className="h-6 w-6 text-zinc-400" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-sans text-lg font-bold text-zinc-950 group-hover:underline group-hover:underline-offset-4">
                    {badge.name}
                  </h2>
                  <p className="mt-1 line-clamp-2 max-w-xl font-mono text-sm leading-6 text-zinc-500">
                    {badge.description}
                  </p>
                </div>
                <div className="shrink-0 text-right font-mono text-sm text-zinc-500">
                  <p className="font-medium text-zinc-950">{STATUS_LABELS[badge.status]}</p>
                  <p className="mt-1">{badge.awardCount} awarded</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          illustration={search ? "empty-box" : "growing"}
          title={search ? "No match" : "No badges yet"}
        >
          {search ? "Try a different search." : "Create the first badge for the community."}
        </EmptyState>
      )}
    </div>
  );
}

export default function BadgesAdminPage() {
  return (
    <RouteGuard permission="badges.view">
      <BadgeAdminContent />
    </RouteGuard>
  );
}
