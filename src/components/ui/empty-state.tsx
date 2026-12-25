import Image from "next/image";
import type React from "react";

export type IllustrationName = "wrong-way" | "growing" | "empty-box" | "waiting" | "oops";

/** For a list with nothing in it yet, or a page that can't be shown. */
export function EmptyState({
  illustration,
  title,
  headingLevel: Heading = "h2",
  children,
  actions,
}: {
  illustration: IllustrationName;
  title: string;
  headingLevel?: "h1" | "h2";
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="grid items-center gap-8 py-10 md:grid-cols-2 md:gap-14">
      <div className="order-2 md:order-1">
        <Heading className="font-sans text-3xl font-bold tracking-tight text-zinc-950">
          {title}
        </Heading>
        <div className="mt-3 max-w-md font-mono text-base leading-7 text-zinc-500">{children}</div>
        {actions && <div className="mt-8 flex flex-wrap items-center gap-3">{actions}</div>}
      </div>
      <Image
        src={`/illustrations/${illustration}.svg`}
        alt=""
        width={1024}
        height={768}
        className="order-1 h-auto w-full max-w-xs md:order-2 md:max-w-md md:justify-self-end"
      />
    </div>
  );
}
