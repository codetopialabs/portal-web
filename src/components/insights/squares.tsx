"use client";

import type React from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/* Charts made of squares: one square stands for one person or one piece of work.
 * When there are too many to draw, each square stands for more, and says so. */

const STEPS = [1, 2, 5, 10, 25, 50, 100, 250, 500, 1000];

/** How much one square stands for, so that the biggest number still fits. */
export function squareSize(biggest: number, mostSquares: number): number {
  return STEPS.find((step) => biggest / step <= mostSquares) ?? Math.ceil(biggest / mostSquares);
}

export const squareNote = (size: number, one: string, many: string) =>
  size === 1 ? `Each square is one ${one}.` : `Each square is up to ${size} ${many}.`;

export function Squares({ count, className }: { count: number; className: string }) {
  return Array.from({ length: count }, (_, index) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: identical squares that never move
    <i key={index} className={cn("h-2.5 w-2.5", className)} />
  ));
}

export function Hint({
  text,
  className,
  children,
}: {
  text: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={text}
          className={cn(
            "cursor-default text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-950",
            className
          )}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent className="rounded-none">{text}</TooltipContent>
    </Tooltip>
  );
}

// ─── Over time ───────────────────────────────────────────────────────────────

const MOST_IN_COLUMN = 30;

export interface Column {
  label: string;
  value: number;
  /** Said when pointing at the column. */
  detail: string;
}

/** Stacks of squares, the newest in black. */
export function Columns({
  data,
  caption,
  one,
  many,
}: {
  data: Column[];
  caption: string;
  one: string;
  many: string;
}) {
  const size = squareSize(Math.max(...data.map((column) => column.value)), MOST_IN_COLUMN);
  return (
    <figure>
      <figcaption className="font-mono text-sm text-zinc-500">
        {squareNote(size, one, many)} {caption}
      </figcaption>
      {/* Reversed, so on a phone it opens on the newest and scrolls back. */}
      <div className="mt-7 flex flex-row-reverse overflow-x-auto pb-1">
        <ol className="mr-auto flex items-end gap-2 sm:gap-[clamp(0.5rem,2.2vw,1.75rem)]">
          {data.map((column, index) => (
            <li key={column.label}>
              <Hint text={column.detail} className="flex min-w-[42px] flex-col items-center gap-2">
                <b className="font-mono text-sm font-semibold text-zinc-950">{column.value}</b>
                {/* Turned upside down, so a row that isn't full ends up on top. */}
                <span className="grid -scale-y-100 grid-cols-[repeat(3,10px)] gap-1">
                  <Squares
                    count={Math.ceil(column.value / size)}
                    className={index === data.length - 1 ? "bg-black" : "bg-zinc-300"}
                  />
                </span>
                <span className="whitespace-nowrap font-mono text-xs text-zinc-500">
                  {column.label}
                </span>
              </Hint>
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
}

// ─── In a row ────────────────────────────────────────────────────────────────

/** Filled squares for what is done, empty ones for what is waiting. */
export function SquareRow({
  filled,
  empty,
  size,
  detail,
  none = "Nothing yet this month",
}: {
  filled: number;
  empty: number;
  size: number;
  detail: string;
  /** Said when there is nothing to draw. */
  none?: string;
}) {
  if (filled + empty === 0) {
    return <span className="font-mono text-sm text-zinc-500">{none}</span>;
  }
  return (
    <Hint text={detail} className="flex flex-wrap gap-1">
      <Squares count={Math.ceil(filled / size)} className="bg-black" />
      <Squares count={Math.ceil(empty / size)} className="border-[1.5px] border-zinc-400" />
    </Hint>
  );
}

/** A bar cut into squares, over a lighter one that stands for everyone. */
export function SquareBar({ share, detail }: { share: number; detail: string }) {
  return (
    <Hint text={detail} className="relative block h-3 w-full">
      <span className="absolute inset-0 bg-[repeating-linear-gradient(90deg,#d4d4d8_0_8px,transparent_8px_12px)]" />
      <span
        className="absolute inset-y-0 left-0 bg-[repeating-linear-gradient(90deg,#000_0_8px,#fff_8px_12px)]"
        style={{ width: `${Math.min(100, share * 100)}%` }}
      />
    </Hint>
  );
}

// ─── Everyone at once ────────────────────────────────────────────────────────

const PARTS = {
  full: "bg-white",
  half: "bg-chart-on-black-1",
  low: "bg-chart-on-black-2",
  empty: "border-[1.5px] border-zinc-500",
};

export interface Part {
  label: string;
  value: number;
  look: keyof typeof PARTS;
}

/** The black panel: every person as a square, with a key underneath. */
export function PeoplePanel({
  title,
  headline,
  note,
  parts,
}: {
  title: string;
  headline: string;
  note: string;
  parts: Part[];
}) {
  const size = squareSize(
    parts.reduce((sum, part) => sum + part.value, 0),
    300
  );
  return (
    <section className="bg-black px-6 py-7 text-white sm:px-12 sm:py-10">
      <h2 className="font-mono text-sm text-zinc-400">{title}</h2>
      <p className="mt-2.5 font-sans text-5xl font-bold tracking-tight sm:text-[56px] sm:leading-none">
        {headline}
      </p>
      <p className="mt-1.5 font-mono text-sm text-zinc-400">
        {note} {squareNote(size, "person", "people")}
      </p>
      <div className="mt-7 flex max-w-[860px] flex-wrap gap-[5px]" aria-hidden="true">
        {parts.map((part) => (
          <Squares
            key={part.label}
            count={Math.ceil(part.value / size)}
            className={cn("h-[13px] w-[13px]", PARTS[part.look])}
          />
        ))}
      </div>
      <ul className="mt-6 flex flex-wrap gap-x-7 gap-y-2 font-mono text-sm text-zinc-300">
        {parts.map((part) => (
          <li key={part.label} className="flex items-center gap-2">
            <i className={cn("h-[11px] w-[11px]", PARTS[part.look])} />
            {part.value} {part.label}
          </li>
        ))}
      </ul>
    </section>
  );
}
