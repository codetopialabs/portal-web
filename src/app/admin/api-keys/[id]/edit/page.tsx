"use client";

import { useParams } from "next/navigation";
import { ApiKeyForm } from "@/components/admin/ApiKeyForm";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiKeys } from "@/hooks/useApiKeys";

function EditApiKey() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useApiKeys();
  const editing = data?.find((key) => key.id === id && key.isActive);

  if (isLoading) return <Skeleton className="h-96 w-full rounded-none" />;
  if (!editing) {
    return <p className="font-mono text-sm text-red-600">This API key could not be found.</p>;
  }
  return <ApiKeyForm key={editing.id} editing={editing} />;
}

export default function EditApiKeyPage() {
  return (
    <RouteGuard permission="api_keys.edit">
      <EditApiKey />
    </RouteGuard>
  );
}
