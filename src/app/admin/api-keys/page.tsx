"use client";

import { KeyRound, Pencil, Plus, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ScopeChips } from "@/components/admin/ScopeChips";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { Badge } from "@/components/ui/badge";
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
import { usePermissionList } from "@/hooks/useAdmin";
import { useApiKeys, useRevokeApiKey } from "@/hooks/useApiKeys";
import { usePermission } from "@/hooks/usePermission";
import { buildPermissionVocab, compressScopes } from "@/lib/scopes";
import type { ApiKey } from "@/types/api-keys.types";

function formatDate(value: string | null) {
  if (!value) return "Never";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "Never";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(
    d
  );
}

function KeyStatusBadge({ apiKey }: { apiKey: ApiKey }) {
  const live = apiKey.isActive && !apiKey.isExpired;
  const label = !apiKey.isActive ? "Revoked" : apiKey.isExpired ? "Expired" : "Active";
  return (
    <Badge
      className={`h-6 rounded-none px-2.5 text-[11px] font-bold ${
        live
          ? "border-success-200 bg-success-50 text-success-700"
          : "border-error-200 bg-error-50 text-error-700"
      }`}
    >
      <span className={`h-1.5 w-1.5 ${live ? "bg-success-600" : "bg-error-600"}`} />
      {label}
    </Badge>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────

function ApiKeysContent() {
  const { data: keys, isLoading } = useApiKeys();
  const { data: permissions } = usePermissionList();
  const { mutate: revokeKey, isPending: isRevoking } = useRevokeApiKey();

  // resource -> set of all actions it defines, used to collapse full coverage to `resource.*`.
  const vocab = useMemo(() => buildPermissionVocab(permissions ?? []), [permissions]);

  const canCreate = usePermission("api_keys.create");
  const canEdit = usePermission("api_keys.edit");
  const canRevoke = usePermission("api_keys.revoke");

  const [revokeTarget, setRevokeTarget] = useState<ApiKey | null>(null);

  function handleRevoke() {
    if (!revokeTarget) return;
    revokeKey(revokeTarget.id, {
      onSuccess: () => {
        toast.success("API key revoked.");
        setRevokeTarget(null);
      },
    });
  }

  return (
    <div className="w-full pb-20">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-grey-200 bg-white">
            <KeyRound className="h-5 w-5 text-icon-tertiary" />
          </div>
          <div>
            <h1 className="font-sans text-2xl font-bold text-text-primary">API Keys</h1>
            <p className="mt-1 font-mono text-xs leading-6 text-text-tertiary">
              Issue scoped keys so external systems can call the community backend.
            </p>
          </div>
        </div>
        {canCreate && (
          <Button asChild className="h-11 shrink-0 rounded-none font-mono text-xs font-bold">
            <Link href="/admin/api-keys/new">
              <Plus className="mr-2 h-4 w-4" />
              Create key
            </Link>
          </Button>
        )}
      </header>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: skeleton rows
            <Skeleton key={i} className="h-20 w-full rounded-none" />
          ))}
        </div>
      ) : !keys || keys.length === 0 ? (
        <div className="rounded-none border border-dashed border-grey-300 bg-white p-14 text-center">
          <p className="font-sans text-base font-black text-text-primary">No API keys yet</p>
          <p className="mt-2 font-mono text-xs text-text-tertiary">
            Create a key to let an external system talk to the backend.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-none border border-grey-200 bg-white">
          <div className="hidden grid-cols-[2fr_1fr_2.4fr_1.1fr_1.1fr_auto] gap-4 border-b border-grey-200 bg-grey-50 px-5 py-3 lg:grid">
            {["Key", "Status", "Scopes", "Last used", "Created", ""].map((h, i) => (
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
            {keys.map((apiKey) => (
              <div
                key={apiKey.id}
                className="grid grid-cols-1 gap-4 px-4 py-5 transition-colors hover:bg-grey-50/60 lg:grid-cols-[2fr_1fr_2.4fr_1.1fr_1.1fr_auto] lg:items-center lg:px-5"
              >
                <div className="min-w-0">
                  <p className="truncate font-sans text-sm font-bold text-text-primary">
                    {apiKey.name}
                  </p>
                  <p className="mt-1 font-mono text-xs text-text-muted">{apiKey.prefix}•••</p>
                </div>

                <div>
                  <KeyStatusBadge apiKey={apiKey} />
                </div>

                <ScopeChips scopes={compressScopes(apiKey.permissions, vocab)} />

                <div className="font-mono text-xs text-text-tertiary">
                  {formatDate(apiKey.lastUsedAt)}
                </div>
                <div className="font-mono text-xs text-text-tertiary">
                  {formatDate(apiKey.createdAt)}
                </div>

                <div className="flex gap-2 lg:justify-end">
                  {canEdit && apiKey.isActive && (
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-none px-3 font-mono text-xs font-bold"
                    >
                      <Link href={`/admin/api-keys/${apiKey.id}/edit`}>
                        <Pencil className="mr-1.5 h-3 w-3" />
                        Edit
                      </Link>
                    </Button>
                  )}
                  {canRevoke && apiKey.isActive && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setRevokeTarget(apiKey)}
                      className="h-8 rounded-none border-error-200 px-3 font-mono text-xs font-bold text-error-700 hover:bg-error-50"
                    >
                      Revoke
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Revoke confirm */}
      <Dialog open={!!revokeTarget} onOpenChange={(open) => !open && setRevokeTarget(null)}>
        <DialogContent className="max-w-md rounded-none border-grey-900 bg-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-sans text-xl font-bold text-error-700">
              <ShieldAlert className="h-5 w-5" />
              Revoke key
            </DialogTitle>
            <DialogDescription className="pt-1 font-mono text-xs leading-6 text-text-secondary">
              Revoking <span className="font-bold text-text-primary">{revokeTarget?.name}</span>{" "}
              immediately breaks any system using it. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setRevokeTarget(null)}
              className="h-10 rounded-none font-mono text-xs font-bold"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleRevoke}
              disabled={isRevoking}
              className="h-10 rounded-none font-mono text-xs font-bold"
            >
              {isRevoking ? "Revoking..." : "Revoke key"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function ApiKeysPage() {
  return (
    <RouteGuard permission="api_keys.view">
      <ApiKeysContent />
    </RouteGuard>
  );
}
