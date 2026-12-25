"use client";

import { Award } from "lucide-react";
import { useState } from "react";
import { cn, withCloudinaryTransform } from "@/lib/utils";

/** A badge's picture on a white square, since the art is mostly black line
 * drawings. `size` is how wide it is shown, in pixels. */
export function BadgeArt({
  imageUrl,
  size,
  className,
}: {
  imageUrl: string;
  size: number;
  className?: string;
}) {
  const [failedUrl, setFailedUrl] = useState<string>();
  return (
    <span className={cn("flex shrink-0 items-center justify-center bg-white", className)}>
      {imageUrl && imageUrl !== failedUrl ? (
        // Uploads come with different margins, so they are trimmed to match.
        // biome-ignore lint/performance/noImgElement: already sized by the image host
        <img
          src={withCloudinaryTransform(imageUrl, `e_trim/c_limit,w_${size * 2}`)}
          alt=""
          loading="lazy"
          onError={() => setFailedUrl(imageUrl)}
          className="h-full w-full object-contain"
        />
      ) : (
        <Award aria-hidden className="h-2/3 w-2/3 text-zinc-400" strokeWidth={1.25} />
      )}
    </span>
  );
}
