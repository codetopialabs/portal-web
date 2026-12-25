"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { ME_QUERY_KEY } from "@/hooks/useMe";
import { AuthService } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { useOnboardingStore } from "@/store/onboarding.store";
import { useUserStore } from "@/store/user.store";
// Login form values (used by LoginForm)
export interface LoginFormValues {
  email: string;
  password: string;
}

// Register form values (used by SignupForm)
export interface SignupFormValues {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
  confirmPassword?: string;
}

export function useLoginMutation(next?: string) {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);

  return useMutation({
    mutationFn: (data: LoginFormValues) => AuthService.login(data),
    onSuccess: (tokens) => {
      setSession(tokens);
      if (!tokens.isOnboarded) {
        useOnboardingStore.getState().reset();
      }
      if (next) {
        router.push(next);
      } else {
        router.push(tokens.isOnboarded ? "/" : "/onboarding");
      }
    },
  });
}

export function useSocialLoginMutation(next?: string) {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);

  return useMutation({
    mutationFn: ({
      provider,
      tokenOrCode,
      redirectUri,
    }: {
      provider: "google" | "github";
      tokenOrCode: string;
      redirectUri?: string;
      /** Where to go after signing in, when it was kept across a trip to GitHub. */
      next?: string;
    }) => AuthService.socialLogin(provider, tokenOrCode, redirectUri),
    onSuccess: (tokens, variables) => {
      setSession(tokens);
      if (!tokens.isOnboarded) {
        useOnboardingStore.getState().reset();
      }
      const destination = variables.next ?? next;
      if (destination) {
        router.push(destination);
      } else {
        router.push(tokens.isOnboarded ? "/" : "/onboarding");
      }
    },
  });
}

export function useRegisterMutation() {
  return useMutation({
    mutationFn: (data: SignupFormValues) =>
      AuthService.register({
        email: data.email,
        username: data.username,
        full_name: `${data.firstName} ${data.lastName}`,
        password: data.password,
      }),
    onSuccess: () => {
      useOnboardingStore.getState().reset();
    },
  });
}

export function useLogoutMutation() {
  const router = useRouter();
  const session = useAuthStore((s) => s.session);
  const clearSession = useAuthStore((s) => s.clearSession);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => AuthService.logout(session?.accessToken ?? ""),
    onSettled: () => {
      clearSession();
      useUserStore.getState().reset();
      useOnboardingStore.getState().reset();
      // Clear the React Query me cache so the next login starts fresh.
      queryClient.removeQueries({ queryKey: ME_QUERY_KEY });

      // Clear walkthrough local storage cache so a different logged-in user on the same device starts fresh
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key?.startsWith("codetopia_walkthrough_")) {
          localStorage.removeItem(key);
        }
      }

      router.push("/login");
    },
  });
}
