import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SocialLink } from "@/services/user.service";

export interface OnboardingData {
  step: number;
  // Terms
  termsAccepted: boolean;
  // Conduct
  conductAgreed: boolean;
  // Background
  discipline: string | null;
  otherDiscipline: string;
  experienceLevel: string | null;
  memberStatus: string | null;
  otherStatus: string;
  currentRole: string;
  // Goals
  primaryGoal: string;
  communityGoals: string[];
  referralSource: string | null;
  otherReferral: string;
  // Team (Teams v2 only)
  primaryTeam: string | null;
  secondaryTeam: string | null;
  hoursPerMonth: string;
  // Profile
  fullName: string;
  username: string;
  dateOfBirth: string;
  gender: string;
  nationality: string;
  discordUsername: string;
  bio: string;
  githubHandle: string;
  linkedinUrl: string;
  twitterHandle: string;
  websiteUrl: string;
  socialLinks: SocialLink[];
  skills: string[];
  avatarUrl: string | null;
}

interface OnboardingStore extends OnboardingData {
  setStep: (step: number) => void;
  merge: (data: Partial<OnboardingData>) => void;
  reset: () => void;
}

const INITIAL: OnboardingData = {
  step: 0,
  termsAccepted: false,
  conductAgreed: false,
  discipline: null,
  otherDiscipline: "",
  experienceLevel: null,
  memberStatus: null,
  otherStatus: "",
  currentRole: "",
  primaryGoal: "",
  communityGoals: [],
  referralSource: null,
  otherReferral: "",
  primaryTeam: null,
  secondaryTeam: null,
  hoursPerMonth: "",
  fullName: "",
  username: "",
  dateOfBirth: "",
  gender: "",
  nationality: "",
  discordUsername: "",
  bio: "",
  githubHandle: "",
  linkedinUrl: "",
  twitterHandle: "",
  websiteUrl: "",
  socialLinks: [],
  skills: [],
  avatarUrl: null,
};

export const useOnboardingStore = create<OnboardingStore>()(
  persist(
    (set) => ({
      ...INITIAL,
      setStep: (step) => set({ step }),
      merge: (data) => set(data),
      reset: () => set(INITIAL),
    }),
    {
      name: "onboarding",
      version: 1,
      // Version 1 removed the intro video, which was step 4. Members who were
      // past it move back one, so they carry on where they stopped.
      migrate: (saved, version) => {
        const data = saved as OnboardingData;
        return version < 1 && data.step > 4 ? { ...data, step: data.step - 1 } : data;
      },
    }
  )
);
