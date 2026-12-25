import { ApiKeyForm } from "@/components/admin/ApiKeyForm";
import { RouteGuard } from "@/components/auth/RouteGuard";

export default function NewApiKeyPage() {
  return (
    <RouteGuard permission="api_keys.create">
      <ApiKeyForm />
    </RouteGuard>
  );
}
