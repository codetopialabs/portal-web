import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface EmailAudience {
  memberIds: string[];
  summary: string;
  setAudience: (memberIds: string[], summary: string) => void;
}

/** Who the next email goes to, carried from the Members page to the compose
 * page. Kept for this tab only, so a refresh does not lose it. */
export const useEmailAudience = create<EmailAudience>()(
  persist(
    (set) => ({
      memberIds: [],
      summary: "",
      setAudience: (memberIds, summary) => set({ memberIds, summary }),
    }),
    { name: "email-audience", storage: createJSONStorage(() => sessionStorage) }
  )
);
