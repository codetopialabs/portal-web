"use client";

import { useCelebrations } from "@/hooks/useCelebrations";
import { usePicture } from "@/hooks/usePicture";
import { withCloudinaryTransform } from "@/lib/utils";
import { BadgeReveal } from "./BadgeReveal";
import { CelebrationScreen } from "./CelebrationScreen";
import { CertificateReveal } from "./CertificateReveal";

function holders(count: number): string {
  if (count <= 1) return "You're the first to earn it.";
  if (count <= 5) return `Only ${count} members have it.`;
  return `${count} members have it.`;
}

/** Shows a member what they earned, once, wherever they are in the portal. */
export function Celebrations() {
  const { current, left, finish } = useCelebrations();
  // Trimmed, and twice the size it is shown at for sharp screens.
  const picture = usePicture(
    current?.kind === "certificate"
      ? current.certificate.artworkUrl
      : withCloudinaryTransform(current?.award.badge.imageUrl ?? "", "e_trim/c_limit,w_416")
  );
  // Nothing moves until the picture is here, so it is never revealed blank.
  if (!current || picture === undefined) return null;
  const shared = { left, onClose: () => finish(current) };

  if (current.kind === "certificate") {
    const { title, certificateType, recipientName } = current.certificate;
    return (
      <CelebrationScreen
        key={current.id}
        {...shared}
        intro="You earned a certificate"
        title={title}
        note={`${certificateType}, awarded to ${recipientName}.`}
        link={{ href: "/achievements", label: "See my achievements" }}
        textAfter={1.9}
      >
        <CertificateReveal certificate={current.certificate} artwork={picture} />
      </CelebrationScreen>
    );
  }

  const { badge, reason } = current.award;
  return (
    <CelebrationScreen
      key={current.id}
      {...shared}
      intro="You earned a badge"
      title={badge.name}
      note={reason || badge.description}
      detail={holders(badge.awardCount ?? 0)}
      link={{ href: `/achievements/${badge.slug}`, label: "See my badge" }}
      textAfter={1.35}
    >
      <BadgeReveal artwork={picture} />
    </CelebrationScreen>
  );
}
