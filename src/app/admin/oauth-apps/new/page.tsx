import { OAuthAppForm } from "@/components/admin/OAuthAppForm";
import { RouteGuard } from "@/components/auth/RouteGuard";

export default function NewOAuthAppPage() {
  return (
    <RouteGuard permission="oauth_apps.create">
      <OAuthAppForm />
    </RouteGuard>
  );
}
