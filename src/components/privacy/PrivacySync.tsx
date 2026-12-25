"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { usePrivacy, useSaveCookies } from "@/hooks/usePrivacy";
import { chooseCookies, forgetCookieChoice, useCookieConsent } from "@/lib/cookie-consent";
import { PrivacyService } from "@/services/privacy.service";
import { useUserStore } from "@/store/user.store";

const VISIT_KEY = "last-visit";

/** Keeps the member's cookie choice in their account, and records one visit a day. */
export function PrivacySync() {
  const memberId = useUserStore((s) => s.profile?.id);
  const { data } = usePrivacy();
  const consent = useCookieConsent();
  const queryClient = useQueryClient();
  const { mutate: saveCookies } = useSaveCookies();
  const saving = useRef<string | null>(null);

  useEffect(() => {
    if (!data || !memberId || consent === undefined || consent?.savedFor === memberId) return;

    if (consent && consent.savedFor === null) {
      // A choice made on this device that is not in an account yet.
      const attempt = `${memberId}:${consent.analytics}`;
      if (saving.current === attempt) return;
      saving.current = attempt;
      saveCookies(consent.analytics, {
        onSuccess: () => chooseCookies(consent.analytics, memberId),
        onSettled: () => {
          saving.current = null;
        },
      });
    } else if (data.cookies) {
      chooseCookies(data.cookies.analytics, memberId);
    } else if (consent) {
      // Someone else's choice on a shared computer. It is not this member's.
      forgetCookieChoice();
    }
  }, [data, memberId, consent, saveCookies]);

  const recordsVisits = Boolean(data?.recordVisits && data.termsAcceptedAt);

  useEffect(() => {
    if (!memberId || !recordsVisits) return;

    async function visit() {
      if (document.visibilityState !== "visible") return;
      const today = `${memberId}:${new Date().toLocaleDateString("en-CA")}`;
      try {
        if (localStorage.getItem(VISIT_KEY) === today) return;
        await PrivacyService.recordVisit();
        localStorage.setItem(VISIT_KEY, today);
        // Today now counts towards the streak on the home page.
        queryClient.invalidateQueries({ queryKey: ["home"] });
      } catch {
        // Counting a visit must never get in the member's way.
      }
    }

    visit();
    // A tab left open overnight counts again once the member comes back to it.
    document.addEventListener("visibilitychange", visit);
    return () => document.removeEventListener("visibilitychange", visit);
  }, [memberId, recordsVisits, queryClient]);

  return null;
}
