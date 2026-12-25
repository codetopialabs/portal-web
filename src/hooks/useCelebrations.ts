"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { BadgesService } from "@/services/badges.service";
import { CertificatesService } from "@/services/certificates.service";
import { useAuthStore } from "@/store/auth.store";
import type { BadgeAward } from "@/types/badges.types";
import type { MyCertificate } from "@/types/certificates.types";

export type Celebration =
  | { kind: "certificate"; id: string; certificate: MyCertificate }
  | { kind: "badge"; id: string; award: BadgeAward };

/** What the member earned and hasn't been shown yet, one at a time. */
export function useCelebrations() {
  const token = useAuthStore((state) => state.session?.accessToken);
  const [shown, setShown] = useState<string[]>([]);
  // Asked when the portal opens and when the member comes back to its tab,
  // never on a timer.
  const shared = { enabled: Boolean(token), retry: false, refetchOnWindowFocus: true } as const;

  const badges = useQuery({
    queryKey: ["celebrations", "badges", token],
    queryFn: BadgesService.pending,
    ...shared,
  });
  const certificates = useQuery({
    queryKey: ["celebrations", "certificates", token],
    queryFn: CertificatesService.pending,
    ...shared,
  });

  const queue: Celebration[] = [
    ...(certificates.data ?? []).map((certificate) => ({
      kind: "certificate" as const,
      id: certificate.id,
      certificate,
    })),
    ...(badges.data ?? []).map((award) => ({ kind: "badge" as const, id: award.id, award })),
  ].filter(({ id }) => !shown.includes(id));

  const finish = ({ kind, id }: Celebration) => {
    setShown((ids) => [...ids, id]);
    // If this fails they see it again next time, which does no harm.
    const save = kind === "badge" ? BadgesService.markSeen : CertificatesService.markSeen;
    save([id]).catch(() => {});
  };

  return { current: queue[0], left: Math.max(0, queue.length - 1), finish };
}
