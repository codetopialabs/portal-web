"use client";

import { GlobeLock, Pencil, Plus, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeleteOAuthApp, useOAuthApps } from "@/hooks/useOAuthApps";
import { usePermission } from "@/hooks/usePermission";
import type { OAuthApp } from "@/types/oauth-apps.types";

function getClientId(app: OAuthApp | null | undefined) {
  return app?.clientId ?? app?.client_id ?? "";
}

function getRedirectUris(app: OAuthApp | null | undefined) {
  return app?.redirectUris ?? app?.redirect_uris ?? "";
}

function formatDate(value: string | null) {
  if (!value) return "Never";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "Never";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(
    d
  );
}

// ─── Page Content ──────────────────────────────────────────────────────────────

function OAuthAppsContent() {
  const { data: apps, isLoading } = useOAuthApps();
  const { mutate: deleteApp, isPending: isDeleting } = useDeleteOAuthApp();

  const canCreate = usePermission("oauth_apps.create");
  const canEdit = usePermission("oauth_apps.edit");
  const canDelete = usePermission("oauth_apps.delete");

  const [deleteTarget, setDeleteTarget] = useState<OAuthApp | null>(null);

  function handleDelete() {
    if (!deleteTarget) return;
    deleteApp(deleteTarget.id, {
      onSuccess: () => {
        toast.success("OAuth App deleted.");
        setDeleteTarget(null);
      },
    });
  }

  return (
    <div className="w-full pb-20">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-grey-200 bg-white">
            <GlobeLock className="h-5 w-5 text-icon-tertiary" />
          </div>
          <div>
            <h1 className="font-sans text-2xl font-bold text-text-primary">OAuth Apps</h1>
            <p className="mt-1 font-mono text-xs leading-6 text-text-tertiary">
              Manage SSO client applications integrated with the community portal.
            </p>
          </div>
        </div>
        {canCreate && (
          <Button asChild className="h-11 shrink-0 rounded-none font-mono text-xs font-bold">
            <Link href="/admin/oauth-apps/new">
              <Plus className="mr-2 h-4 w-4" />
              Create app
            </Link>
          </Button>
        )}
      </header>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: skeleton rows
            <Skeleton key={i} className="h-24 w-full rounded-none" />
          ))}
        </div>
      ) : !apps || apps.length === 0 ? (
        <div className="rounded-none border border-dashed border-grey-300 bg-white p-14 text-center">
          <p className="font-sans text-base font-black text-text-primary">No OAuth apps yet</p>
          <p className="mt-2 font-mono text-xs text-text-tertiary">
            Create an OAuth application to allow SSO from another site.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-none border border-grey-200 bg-white">
          <div className="hidden grid-cols-[2fr_3fr_1.5fr_auto] gap-4 border-b border-grey-200 bg-grey-50 px-5 py-3 lg:grid">
            {["App", "Client ID & URIs", "Created", ""].map((h, i) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: static header labels
                key={i}
                className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted"
              >
                {h || <span className="sr-only">Actions</span>}
              </span>
            ))}
          </div>

          <div className="divide-y divide-grey-200">
            {apps.map((app) => (
              <div
                key={app.id}
                className="grid grid-cols-1 gap-4 px-4 py-5 transition-colors hover:bg-grey-50/60 lg:grid-cols-[2fr_3fr_1.5fr_auto] lg:items-start lg:px-5"
              >
                <div className="min-w-0">
                  <p className="truncate font-sans text-sm font-bold text-text-primary">
                    {app.name}
                  </p>
                  <p className="mt-1 font-mono text-[11px] uppercase text-text-muted">
                    ID: {app.id}
                  </p>
                </div>

                <div className="min-w-0">
                  <div className="mb-2">
                    <span className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                      Client ID
                    </span>
                    <code className="break-all font-mono text-xs text-text-secondary">
                      {getClientId(app)}
                    </code>
                  </div>
                  <div>
                    <span className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                      Redirect URIs
                    </span>
                    <div className="font-mono text-xs text-text-secondary break-all">
                      {getRedirectUris(app).trim() ? (
                        getRedirectUris(app)
                          .trim()
                          .split(/\s+/)
                          .map((uri) => <div key={uri}>{uri}</div>)
                      ) : (
                        <div className="text-text-muted">No redirect URIs configured.</div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="font-mono text-xs text-text-tertiary">
                  {formatDate(app.created)}
                </div>

                <div className="flex gap-2 lg:justify-end">
                  {canEdit && (
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-none px-3 font-mono text-xs font-bold"
                    >
                      <Link href={`/admin/oauth-apps/${app.id}/edit`}>
                        <Pencil className="mr-1.5 h-3.5 w-3.5" />
                        Edit
                      </Link>
                    </Button>
                  )}
                  {canDelete && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteTarget(app)}
                      className="h-8 rounded-none border-error-200 px-3 font-mono text-xs font-bold text-error-700 hover:bg-error-50"
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Delete confirm */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="max-w-md rounded-none border-grey-900 bg-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-sans text-xl font-bold text-error-700">
              <ShieldAlert className="h-5 w-5" />
              Delete App
            </DialogTitle>
            <DialogDescription className="pt-1 font-mono text-xs leading-6 text-text-secondary">
              Deleting <span className="font-bold text-text-primary">{deleteTarget?.name}</span>{" "}
              instantly revokes all active tokens for this SSO app. This action is destructive and
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setDeleteTarget(null)}
              className="h-10 rounded-none font-mono text-xs font-bold"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
              className="h-10 rounded-none font-mono text-xs font-bold"
            >
              {isDeleting ? "Deleting..." : "Delete app"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function OAuthAppsPage() {
  return (
    <RouteGuard permission="oauth_apps.view">
      <OAuthAppsContent />
    </RouteGuard>
  );
}
