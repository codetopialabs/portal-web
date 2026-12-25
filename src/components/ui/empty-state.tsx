import type React from "react";
import { cn } from "@/lib/utils";

const ILLUSTRATIONS = {
  "wrong-way": { ratio: "aspect-[743/719]", tint: "bg-[#ffd9d2]" },
  growing: { ratio: "aspect-[810/759]", tint: "bg-[#cdeedd]" },
  "empty-box": { ratio: "aspect-[834/651]", tint: "bg-[#ffe3b0]" },
  waiting: { ratio: "aspect-[888/704]", tint: "bg-[#d3e4fd]" },
  oops: { ratio: "aspect-[968/768]", tint: "bg-[#e1dafb]" },
} as const;

/** For a list with nothing in it yet, or a page that can't be shown. The
 * drawing stands on the floor of a coloured band, with the words below it. */
export function EmptyState({
  illustration,
  title,
  headingLevel: Heading = "h2",
  children,
  actions,
}: {
  illustration: keyof typeof ILLUSTRATIONS;
  title: string;
  headingLevel?: "h1" | "h2";
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  const { ratio, tint } = ILLUSTRATIONS[illustration];
  return (
    <section className="border border-zinc-950 bg-white">
      <div className={cn("flex border-b border-zinc-950 px-6 pt-8 sm:px-10", tint)}>
        {/* biome-ignore lint/performance/noImgElement: a local SVG has nothing to optimise */}
        <img
          src={`/illustrations/${illustration}.svg`}
          alt=""
          className={cn("h-44 w-auto sm:h-56", ratio)}
        />
      </div>
      <div className="px-6 py-8 sm:px-10">
        <Heading className="font-sans text-2xl font-bold tracking-tight text-zinc-950">
          {title}
        </Heading>
        <div className="mt-2 max-w-xl font-mono text-base leading-7 text-zinc-600">{children}</div>
        {actions && <div className="mt-6 flex flex-wrap items-center gap-3">{actions}</div>}
      </div>
    </section>
  );
}
