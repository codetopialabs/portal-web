import axiosInstance from "@/lib/axios";

export interface PrivacyState {
  termsVersion: string;
  termsAcceptedAt: string | null;
  cookies: { analytics: boolean; chosenAt: string } | null;
  recordVisits: boolean;
}

interface ApiResponse<T> {
  data: T;
}

export const PrivacyService = {
  async get(): Promise<PrivacyState> {
    const response = await axiosInstance.get<ApiResponse<PrivacyState>>("/privacy/", {
      silentError: true,
    });
    return response.data.data;
  },

  async acceptTerms(version: string): Promise<PrivacyState> {
    const response = await axiosInstance.post<ApiResponse<PrivacyState>>("/privacy/terms/", {
      version,
    });
    return response.data.data;
  },

  async saveCookies(analytics: boolean): Promise<PrivacyState> {
    const response = await axiosInstance.post<ApiResponse<PrivacyState>>(
      "/privacy/cookies/",
      { analytics },
      { silentError: true }
    );
    return response.data.data;
  },

  async setRecordVisits(recordVisits: boolean): Promise<PrivacyState> {
    const response = await axiosInstance.patch<ApiResponse<PrivacyState>>("/privacy/", {
      record_visits: recordVisits,
    });
    return response.data.data;
  },

  async recordVisit(): Promise<void> {
    await axiosInstance.post(
      "/privacy/visit/",
      { time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC" },
      { silentError: true }
    );
  },
};
