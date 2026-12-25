"use client";

import { useParams } from "next/navigation";
import { OAuthAppForm } from "@/components/admin/OAuthAppForm";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { Skeleton } from "@/components/ui/skeleton";
import { useOAuthApps } from "@/hooks/useOAuthApps";

function EditOAuthApp() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useOAuthApps();
  const editing = data?.find((app) => String(app.id) === id);

  if (isLoading) return <Skeleton className="h-96 w-full rounded-none" />;
  if (!editing) {
    return <p className="font-mono text-sm text-red-600">This OAuth app could not be found.</p>;
  }
  return <OAuthAppForm key={editing.id} editing={editing} />;
}

export default function EditOAuthAppPage() {
  return (
    <RouteGuard permission="oauth_apps.edit">
      <EditOAuthApp />
    </RouteGuard>
  );
}
