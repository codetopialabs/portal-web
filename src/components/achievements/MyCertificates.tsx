"use client";

import { Download, Loader2, ScrollText } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { TextLink } from "@/components/insights/parts";
import { Button } from "@/components/ui/button";
import { cn, formatDate, getCertificateVerifyUrl } from "@/lib/utils";
import type { MyCertificate } from "@/types/certificates.types";
import { AchievementSection } from "./AchievementSection";

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "certificate"
  );
}

function extensionFromUrl(url: string): string {
  const match = /\.([a-zA-Z0-9]+)(?:\?|$)/.exec(url);
  return match ? match[1] : "png";
}

// A plain <a download href="https://cloudinary.../..."> is silently ignored
// by browsers for cross-origin URLs -- the file just opens/displays instead
// of saving. Fetching it as a blob first and downloading from an object URL
// (same-origin) is what actually forces a save-to-disk.
async function downloadCertificate(url: string, filename: string) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Download failed.");
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  } catch {
    toast.error("Couldn't download directly — opening it instead, save it from there.");
    window.open(url, "_blank", "noreferrer");
  }
}

function DownloadButton({ certificate }: { certificate: MyCertificate }) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const filename = `${slugify(certificate.title)}-${certificate.verificationCode}.${extensionFromUrl(certificate.artworkUrl)}`;
      await downloadCertificate(certificate.artworkUrl, filename);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Button
      type="button"
      onClick={handleDownload}
      disabled={downloading}
      className="h-11 gap-2 px-6 font-mono"
    >
      {downloading ? <Loader2 className="animate-spin" /> : <Download />}
      {downloading ? "Downloading…" : "Download"}
    </Button>
  );
}

function CertificateCard({ certificate, wide }: { certificate: MyCertificate; wide: boolean }) {
  const isRevoked = certificate.status === "revoked";
  const { title, certificateType, artworkUrl, issuedDate, verificationCode } = certificate;

  return (
    <li
      className={cn(
        "flex flex-col border border-zinc-200 bg-white",
        wide && "md:col-span-2 md:flex-row"
      )}
    >
      <div
        className={cn(
          "flex aspect-[7/5] items-center justify-center border-b border-zinc-200 bg-grey-100 p-5 sm:p-7",
          wide && "md:w-3/5 md:border-b-0 md:border-r",
          isRevoked && "opacity-40 grayscale"
        )}
      >
        {artworkUrl ? (
          // biome-ignore lint/performance/noImgElement: artwork of any size
          <img
            src={artworkUrl}
            alt=""
            loading="lazy"
            className="max-h-full max-w-full object-contain shadow-[0_10px_30px_rgba(0,0,0,0.14)]"
          />
        ) : (
          <ScrollText aria-hidden className="h-16 w-16 text-zinc-300" strokeWidth={1} />
        )}
      </div>
      <div className={cn("flex min-w-0 flex-1 flex-col p-5 sm:p-7", wide && "md:justify-center")}>
        <p className="font-mono text-sm text-zinc-500">
          {isRevoked ? "Withdrawn" : certificateType}
        </p>
        <h3
          className={cn(
            "mt-1 text-balance font-sans text-xl font-bold tracking-tight text-zinc-950",
            wide && "md:text-3xl"
          )}
        >
          {title}
        </h3>
        <p className="mt-2 font-mono text-sm text-zinc-500">Issued {formatDate(issuedDate)}</p>
        <div
          className={cn(
            "mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-6",
            wide && "md:mt-0"
          )}
        >
          {!isRevoked && artworkUrl && <DownloadButton certificate={certificate} />}
          <TextLink href={getCertificateVerifyUrl(verificationCode)}>Proof it's real</TextLink>
        </div>
      </div>
    </li>
  );
}

export function MyCertificates({ certificates }: { certificates: MyCertificate[] }) {
  return (
    <AchievementSection
      title="Certificates"
      count={certificates.length}
      note={
        certificates.length > 0
          ? undefined
          : "None yet. When a certificate is issued to you, you can see and download it here."
      }
    >
      {certificates.length > 0 && (
        <ul className="grid gap-4 md:grid-cols-2">
          {certificates.map((certificate, index) => (
            // With an odd number, the first one fills the row so there is no gap.
            <CertificateCard
              key={certificate.id}
              certificate={certificate}
              wide={index === 0 && certificates.length % 2 === 1}
            />
          ))}
        </ul>
      )}
    </AchievementSection>
  );
}
