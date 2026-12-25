import axiosInstance from "@/lib/axios";
import type { HomeData, UpcomingEvents } from "@/types/home.types";

export const HomeService = {
  async get(): Promise<HomeData> {
    const response = await axiosInstance.get<{ data: HomeData }>("/home/", {
      params: { time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC" },
      silentError: true,
    });
    return response.data.data;
  },

  async upcomingEvents(): Promise<UpcomingEvents> {
    const response = await axiosInstance.get<{ data: UpcomingEvents }>("/home/events/", {
      silentError: true,
    });
    return response.data.data;
  },
};
