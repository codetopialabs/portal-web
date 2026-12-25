"use client";

import { usePathname } from "next/navigation";
import { create } from "zustand";
import { TERMS_VERSION } from "@/data/legal";
import { usePrivacy } from "@/hooks/usePrivacy";
import { useUserStore } from "@/store/user.store";

// Where the question would cover the text it links to, or a step that asks the same.
const HIDDEN_ON = ["/terms", "/privacy", "/onboarding"];

const usePostponed = create(() => ({ isPostponed: false }));

/** Whether to ask the member to agree to new terms. `isReady` is false until
 * that is known, so other things that open by themselves can wait for it. */
export function useTermsPrompt() {
  const pathname = usePathname();
  const isOnboarded = useUserStore((s) => s.isOnboarded);
  const isPostponed = usePostponed((s) => s.isPostponed);
  const { data, isLoading } = usePrivacy();

  const isOpen =
    isOnboarded &&
    !isPostponed &&
    // While the two sides are being updated the versions can differ. Asking
    // then would record agreement to a text the member can't see.
    data?.termsVersion === TERMS_VERSION &&
    data.termsAcceptedAt === null &&
    !HIDDEN_ON.includes(pathname);

  return {
    isOpen,
    isReady: !isLoading,
    postpone: () => usePostponed.setState({ isPostponed: true }),
  };
}
