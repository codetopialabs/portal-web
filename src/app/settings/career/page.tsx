"use client";

import { Ban, CheckCircle2, Clock3, Loader2, Pencil, Plus, Trash2, XCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useDeleteCareerProgression, useMyCareerProgressions } from "@/hooks/useCareerProgressions";
import type { CareerProgression, CareerProgressionStatus } from "@/types/career-progressions.types";

// ── Status meta ───────────────────────────────────────────────────────────────

const STATUS_META: Record<
  CareerProgressionStatus,
  { label: string; icon: typeof Clock3; className: string }
> = {
  pending: {
    label: "Pending review",
    icon: Clock3,
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  approved: {
    label: "Approved",
    icon: CheckCircle2,
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  rejected: {
    label: "Changes needed",
    icon: XCircle,
    className: "border-red-200 bg-red-50 text-red-700",
  },
  revoked: {
    label: "Revoked",
    icon: Ban,
    className: "border-zinc-300 bg-zinc-100 text-zinc-600",
  },
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDateRange(startDate: string, endDate: string | null): string {
  const fmt = (d: string) =>
    new Intl.DateTimeFormat("en", { month: "short", year: "numeric" }).format(new Date(d));
  return `${fmt(startDate)} – ${endDate ? fmt(endDate) : "Present"}`;
}

function getDuration(startDate: string, endDate: string | null): string {
  const start = new Date(startDate);
  const end = endDate ? new Date(endDate) : new Date();
  const totalMonths =
    (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
  if (totalMonths < 1) return "< 1 mo";
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts: string[] = [];
  if (years > 0) parts.push(`${years} yr${years > 1 ? "s" : ""}`);
  if (months > 0) parts.push(`${months} mo${months > 1 ? "s" : ""}`);
  return parts.join(" ");
}

function StatusPill({ status }: { status: CareerProgressionStatus }) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex h-7 items-center gap-1.5 border px-2.5 font-mono text-[10px] font-black uppercase tracking-widest ${meta.className}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {meta.label}
    </span>
  );
}

// ── Card ──────────────────────────────────────────────────────────────────────

function ProgressionCard({ item }: { item: CareerProgression }) {
  const editHref = `/settings/career/${item.id}/edit`;
  const deleteMutation = useDeleteCareerProgression();
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    try {
      await deleteMutation.mutateAsync(item.id);
      toast.success("Entry deleted.");
    } catch {
      // Axios interceptor already surfaces the error toast.
    }
    setConfirmDelete(false);
  }

  return (
    <article className="p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h3 className="font-sans text-base font-bold text-zinc-950">{item.title}</h3>
          <p className="mt-0.5 font-mono text-xs font-bold text-zinc-500">
            {item.teamName ?? "Codetopia Community"}
          </p>
          <p className="mt-1 font-mono text-xs text-zinc-400">
            {formatDateRange(item.startDate, item.endDate)}
            <span className="ml-2 text-zinc-300">·</span>
            <span className="ml-2">{getDuration(item.startDate, item.endDate)}</span>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <StatusPill status={item.status} />
          <Link
            href={editHref}
            aria-label="Edit entry"
            className="flex h-7 w-7 items-center justify-center border border-zinc-200 text-zinc-400 hover:border-zinc-900 hover:text-zinc-900"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            title={confirmDelete ? "Click again to confirm delete" : "Delete entry"}
            className={`flex h-7 items-center gap-1 border px-2 font-mono text-xs font-medium transition-colors ${
              confirmDelete
                ? "border-red-300 bg-red-50 text-red-700 hover:bg-red-100"
                : "border-zinc-200 text-zinc-400 hover:border-red-300 hover:text-red-600"
            }`}
          >
            {deleteMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
            {confirmDelete && <span>Confirm</span>}
          </button>
        </div>
      </div>

      {item.description && (
        <p className="mt-3 whitespace-pre-wrap font-mono text-xs leading-5 text-zinc-500">
          {item.description}
        </p>
      )}

      {item.status === "rejected" || item.status === "revoked" ? (
        <div className="mt-4 border-t border-red-100 pt-4 space-y-3">
          {item.reviewNote && (
            <div className="border-l-2 border-red-400 pl-3">
              <p className="font-mono text-xs font-medium text-red-500 mb-1">
                {item.status === "revoked" ? "Reason for revoking" : "Reviewer feedback"}
              </p>
              <p className="font-mono text-xs leading-5 text-zinc-600">{item.reviewNote}</p>
            </div>
          )}
          <Link
            href={editHref}
            className="inline-flex h-9 items-center gap-2 border border-zinc-900 bg-zinc-950 px-4 font-mono text-xs font-medium text-white hover:bg-zinc-800 transition-colors"
          >
            <Pencil className="h-3 w-3" />
            Edit and resubmit
          </Link>
        </div>
      ) : item.reviewNote ? (
        <p className="mt-4 border-l-2 border-zinc-900 pl-3 font-mono text-xs leading-5 text-zinc-500">
          {item.reviewNote}
        </p>
      ) : null}
    </article>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function SettingsCareerPage() {
  const { data: progressions = [], isLoading } = useMyCareerProgressions();

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex items-end justify-between border-b border-zinc-200 pb-5">
        <div>
          <h2 className="font-sans text-xl font-bold text-zinc-950">Career Progression</h2>
          <p className="mt-1 font-mono text-xs text-zinc-400">
            Approved entries appear on your public profile.
          </p>
        </div>
        <Button
          asChild
          className="h-10 rounded-none bg-zinc-950 font-mono text-sm font-medium text-white hover:bg-zinc-800"
        >
          <Link href="/settings/career/new">
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Add entry
          </Link>
        </Button>
      </div>

      {/* ── List ── */}
      {isLoading ? (
        <div className="border border-zinc-200 bg-white p-8 font-mono text-sm text-zinc-400">
          Loading progression history...
        </div>
      ) : progressions.length === 0 ? (
        <EmptyState illustration="growing" title="No entries yet">
          Add the roles you've held in the community. They show on your public profile once they're
          approved.
        </EmptyState>
      ) : (
        <div className="divide-y divide-zinc-100 border border-zinc-200 bg-white">
          {progressions.map((item) => (
            <ProgressionCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
