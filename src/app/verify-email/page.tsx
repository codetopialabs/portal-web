"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthService } from "@/services/auth.service";

type State = "loading" | "success" | "error";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [state, setState] = useState<State>("loading");
  const [message, setMessage] = useState("");

  // Verification is its own effect, with no timer -- `cancelled` just
  // guards against a late response calling setState after unmount.
  useEffect(() => {
    const token = searchParams.get("token");
    if (!token) {
      setState("error");
      setMessage("Invalid verification link.");
      return;
    }

    let cancelled = false;

    AuthService.verifyEmail(token)
      .then((res) => {
        if (cancelled) return;
        setState("success");
        setMessage(res.detail);
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setState("error");
        setMessage(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  // Separate effect for the post-success redirect timer, so it's a plain
  // synchronous setTimeout/clearTimeout pair with nothing async in between.
  useEffect(() => {
    if (state !== "success") return;
    const redirectTimeout = setTimeout(() => router.push("/login"), 3000);
    return () => clearTimeout(redirectTimeout);
  }, [state, router]);

  return (
    <AuthLayout>
      <div className="w-full max-w-[420px] space-y-6">
        {state === "loading" && (
          <div className="flex items-center gap-3">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            <p className="text-sm text-zinc-400">Verifying your email…</p>
          </div>
        )}

        {state === "success" && (
          <>
            <div className="space-y-1">
              <h1 className="font-sans text-4xl font-bold tracking-tight text-white">
                Email verified
              </h1>
              <p className="text-sm text-zinc-400">{message}</p>
              <p className="text-xs text-zinc-500">Redirecting to sign in…</p>
            </div>
            <Link
              href="/login"
              className="flex w-full items-center justify-center gap-2 h-11 bg-white text-black text-sm font-semibold py-2.5 px-4 hover:bg-zinc-200 transition-colors"
            >
              Sign in now <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </>
        )}

        {state === "error" && (
          <>
            <div className="space-y-1">
              <h1 className="font-sans text-4xl font-bold tracking-tight text-white">
                Verification failed
              </h1>
              <p className="text-sm text-zinc-400">{message}</p>
            </div>
            <Link
              href="/login"
              className="flex w-full items-center justify-center gap-2 h-11 border border-zinc-700 bg-zinc-900 text-sm font-medium text-white py-2.5 px-4 hover:bg-white/10 hover:border-white/20 transition-colors"
            >
              Back to sign in <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </>
        )}
      </div>
    </AuthLayout>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <AuthLayout>
          <div className="text-sm text-zinc-400">Loading...</div>
        </AuthLayout>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
