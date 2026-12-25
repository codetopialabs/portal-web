import axiosInstance from "@/lib/axios";
import type { HomeData } from "@/types/home.types";

export const HomeService = {
  async get(): Promise<HomeData> {
    const response = await axiosInstance.get<{ data: HomeData }>("/home/", {
      params: { time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC" },
      silentError: true,
    });
    return response.data.data;
  },
};
