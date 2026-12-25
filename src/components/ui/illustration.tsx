import { cn } from "@/lib/utils";

// The shape of each drawing, so the page doesn't jump while it loads.
const ILLUSTRATIONS = {
  "wrong-way": "aspect-[791/719]",
  growing: "aspect-[850/783]",
  "empty-box": "aspect-[834/651]",
  waiting: "aspect-[888/704]",
  oops: "aspect-[1032/803]",
} as const;

export type IllustrationName = keyof typeof ILLUSTRATIONS;

export function Illustration({ name, className }: { name: IllustrationName; className?: string }) {
  return (
    <picture className="contents">
      {/* One part of each drawing moves: made by scripts/animate-illustrations.mjs. */}
      <source
        media="(prefers-reduced-motion: no-preference)"
        srcSet={`/illustrations/${name}-moving.svg`}
      />
      <img
        src={`/illustrations/${name}.svg`}
        alt=""
        className={cn("illustration", ILLUSTRATIONS[name], className)}
      />
    </picture>
  );
}
