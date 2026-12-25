"use client";

import { FaGithub } from "react-icons/fa";
import { GoogleLoginButton } from "@/components/auth/GoogleLoginButton";
import { Button } from "@/components/ui/button";
import type { useSocialLoginMutation } from "@/hooks/useAuthMutations";
import {
  GITHUB_CLIENT_ID,
  GOOGLE_CLIENT_ID,
  HAS_SOCIAL_PROVIDERS,
  startGithubSignIn,
} from "@/lib/social-auth";

/**
 * Google and GitHub buttons shared by the login and sign-up pages. Each shows
 * only when its provider is set up. Must be inside <GoogleAuthProvider>.
 */
export function SocialButtons({
  label,
  mutation,
  disabled,
  next,
  error,
}: {
  label: string;
  mutation: ReturnType<typeof useSocialLoginMutation>;
  disabled?: boolean;
  next?: string;
  error?: string;
}) {
  if (!HAS_SOCIAL_PROVIDERS) return null;

  const isBusy = disabled || mutation.isPending;
  const message = mutation.isError
    ? mutation.error?.message || "Social login failed. Please try again."
    : error;

  return (
    <>
      <div className="relative py-1">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-zinc-700/60" />
        </div>
        <div className="relative flex justify-center text-xs text-zinc-500">
          <span className="bg-black px-3">{label}</span>
        </div>
      </div>

      <div className="grid grid-flow-col auto-cols-fr gap-3">
        {GOOGLE_CLIENT_ID && (
          <GoogleLoginButton
            onToken={(token) => mutation.mutate({ provider: "google", tokenOrCode: token })}
            disabled={isBusy}
            isLoading={mutation.isPending}
          />
        )}
        {GITHUB_CLIENT_ID && (
          <Button
            type="button"
            variant="outline"
            onClick={() => startGithubSignIn(next)}
            className="bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 hover:border-zinc-500 text-zinc-200 hover:text-white h-11 rounded-none text-sm font-medium transition-all"
            disabled={isBusy}
          >
            {mutation.isPending ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-200 border-t-transparent" />
            ) : (
              <>
                <FaGithub className="mr-2 h-4 w-4" />
                GitHub
              </>
            )}
          </Button>
        )}
      </div>
      {message && (
        <p role="alert" className="text-red-400 text-xs">
          {message}
        </p>
      )}
    </>
  );
}
