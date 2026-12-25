"use client";

import { useMemo } from "react";
import { getApps } from "@/data/apps";
import { useFeature } from "@/hooks/useFeatures";
import { useUserStore } from "@/store/user.store";

/** The apps the signed-in member can use. */
export function useApps() {
  const permissions = useUserStore((s) => s.profile?.permissions);
  const teamsV2 = useFeature("teamsV2");
  return useMemo(() => getApps(permissions ?? [], teamsV2), [permissions, teamsV2]);
}
