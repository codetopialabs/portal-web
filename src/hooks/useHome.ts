"use client";

import { useQuery } from "@tanstack/react-query";
import { HomeService } from "@/services/home.service";
import { useUserStore } from "@/store/user.store";

export function useHome() {
  // Keyed by member, so the next person to sign in never sees the last one's streak.
  const memberId = useUserStore((s) => s.profile?.id);
  return useQuery({
    queryKey: ["home", memberId],
    queryFn: HomeService.get,
    enabled: Boolean(memberId),
    staleTime: 60_000,
  });
}

export function useUpcomingEvents() {
  return useQuery({
    queryKey: ["upcoming-events"],
    queryFn: HomeService.upcomingEvents,
    // The server already keeps the last list for when events can't be reached.
    retry: 1,
    staleTime: 60_000,
  });
}
