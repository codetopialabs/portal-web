import type React from "react";
import { DotArt, type DotArtName, DotGrid } from "@/components/brand/DotArt";

/** For a list with nothing in it yet, or a page that can't be shown. It is a
 * black panel, so buttons passed as actions should suit a dark background. */
export function EmptyState({
  art,
  title,
  headingLevel: Heading = "h2",
  children,
  actions,
}: {
  art: DotArtName;
  title: string;
  headingLevel?: "h1" | "h2";
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    // The padding is a multiple of the grid, so drawing and grid line up.
    <section className="relative overflow-hidden bg-black p-6 text-white sm:p-12">
      <DotGrid className="text-zinc-700" />
      <div className="relative">
        <DotArt name={art} />
        <Heading className="mt-9 font-sans text-2xl font-bold tracking-tight">{title}</Heading>
        <div className="mt-2 max-w-lg font-mono text-base leading-7 text-zinc-400">{children}</div>
        {actions && <div className="mt-8 flex flex-wrap items-center gap-3">{actions}</div>}
      </div>
    </section>
  );
}
