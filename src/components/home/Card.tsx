import type React from "react";
import { TextLink } from "@/components/insights/parts";
import { cn } from "@/lib/utils";

/** Cards side by side. When one is left out, the others grow to fill the row. */
export function CardRow({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-4 empty:hidden lg:flex-row">{children}</div>;
}

export function Card({
  id,
  title,
  link,
  wide = false,
  dark = false,
  className,
  children,
}: {
  id?: string;
  title: string;
  link?: { label: string; href: string };
  /** Takes two thirds of the row instead of an equal share. */
  wide?: boolean;
  dark?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(
        "flex min-w-0 flex-col p-5 sm:p-6",
        wide ? "lg:flex-[2]" : "lg:flex-1",
        dark ? "bg-black text-white" : "border border-zinc-200 bg-white text-zinc-950",
        className
      )}
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-sans text-[17px] font-bold tracking-tight">{title}</h2>
        {link && <TextLink href={link.href}>{link.label}</TextLink>}
      </div>
      {children}
    </section>
  );
}

/** The one number a card is about. */
export function BigNumber({ value, children }: { value: number; children: React.ReactNode }) {
  return (
    <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
      <span className="font-sans text-[40px] font-bold leading-none">
        {value.toLocaleString("en")}
      </span>
      <span className="font-mono text-sm text-zinc-500">{children}</span>
    </p>
  );
}
