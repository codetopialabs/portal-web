"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import axiosInstance from "@/lib/axios";
import type { ApiResponse } from "@/types/api.types";
import type { AppHistory, InsightsByApp } from "@/types/insights.types";

/** Always read again when the page opens, so finished work leaves the list. */
export function useInsights<App extends keyof InsightsByApp>(app: App) {
  return useQuery({
    queryKey: ["insights", app],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<InsightsByApp[App]>>(`/insights/${app}/`);
      return res.data.data;
    },
    refetchOnMount: "always",
  });
}

/** Months look like "2026-01". Left out: the last 12 months. */
export function useAppHistory(app: keyof InsightsByApp, from: string | null, to: string | null) {
  return useQuery({
    queryKey: ["insights", app, "history", from, to],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<AppHistory>>(`/insights/${app}/history/`, {
        params: { from: from ?? undefined, to: to ?? undefined },
      });
      return res.data.data;
    },
    // Keep the charts on screen while another period loads.
    placeholderData: keepPreviousData,
  });
}
