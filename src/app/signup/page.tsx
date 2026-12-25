import { AuthLayout } from "@/components/auth/AuthLayout";
import { GoogleAuthProvider } from "@/components/auth/GoogleAuthProvider";
import { SignupForm } from "@/components/auth/SignupForm";

export default function SignupPage() {
  return (
    <AuthLayout>
      <GoogleAuthProvider>
        <SignupForm />
      </GoogleAuthProvider>
    </AuthLayout>
  );
}
