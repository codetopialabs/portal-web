"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { TERMS_VERSION } from "@/data/legal";
import { type PrivacyChoices, PrivacyService, type PrivacyState } from "@/services/privacy.service";
import { useAuthStore } from "@/store/auth.store";
import { useUserStore } from "@/store/user.store";

export function usePrivacy() {
  const session = useAuthStore((s) => s.session);
  // Keyed by member, so the next person to sign in never sees the last one's choices.
  const memberId = useUserStore((s) => s.profile?.id);

  return useQuery({
    queryKey: ["privacy", memberId],
    queryFn: PrivacyService.get,
    enabled: Boolean(session && memberId),
    staleTime: 5 * 60_000,
    retry: 1,
  });
}

function usePrivacyMutation<T>(mutationFn: (value: T) => Promise<PrivacyState>) {
  const queryClient = useQueryClient();
  const memberId = useUserStore((s) => s.profile?.id);
  return useMutation({
    mutationFn,
    // The page opens with many requests at once, and the server may turn one away.
    retry: 2,
    onSuccess: (state) => queryClient.setQueryData(["privacy", memberId], state),
  });
}

export const useAcceptTerms = () =>
  usePrivacyMutation<void>(() => PrivacyService.acceptTerms(TERMS_VERSION));

export const useSaveCookies = () => usePrivacyMutation(PrivacyService.saveCookies);

export function useUpdatePrivacy() {
  const queryClient = useQueryClient();
  return usePrivacyMutation(async (choices: Partial<PrivacyChoices>) => {
    const state = await PrivacyService.update(choices);
    // The home page shows the streak and the community's news.
    queryClient.invalidateQueries({ queryKey: ["home"] });
    return state;
  });
}
