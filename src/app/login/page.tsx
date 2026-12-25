import { AuthLayout } from "@/components/auth/AuthLayout";
import { GoogleAuthProvider } from "@/components/auth/GoogleAuthProvider";
import { LoginForm } from "@/components/auth/LoginForm";
import { safeNextPath } from "@/lib/social-auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string; next?: string }>;
}) {
  const { reason, next } = await searchParams;
  const sessionExpired = reason === "session_expired";

  return (
    <AuthLayout>
      <GoogleAuthProvider>
        <LoginForm sessionExpired={sessionExpired} next={safeNextPath(next)} />
      </GoogleAuthProvider>
    </AuthLayout>
  );
}
