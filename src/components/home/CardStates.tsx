"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Illustration, type IllustrationName } from "@/components/ui/illustration";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Card } from "./Card";

/** Says something in place of what a card usually shows. The words go below the
 * drawing in a narrow card and beside it in a wide one. */
export function CardMessage({
  illustration,
  title,
  children,
}: {
  illustration: IllustrationName;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="@container mt-4 flex flex-1 border-t border-zinc-200 pt-4">
      <div className="flex flex-1 flex-col gap-4 @md:flex-row @md:items-center @md:gap-6">
        <Illustration name={illustration} className="h-auto w-32 shrink-0" />
        <div className="min-w-0">
          <h3 className="font-sans text-lg font-bold tracking-tight text-zinc-950">{title}</h3>
          <div className="mt-1 font-mono text-sm leading-6 text-zinc-600">{children}</div>
        </div>
      </div>
    </div>
  );
}

type Query<T> = Pick<UseQueryResult<T>, "data" | "error" | "isFetching" | "refetch">;

export function CardFailed({ what, query }: { what: string; query: Query<unknown> }) {
  return (
    <CardMessage illustration="oops" title={`${what} didn't load`}>
      <p>Give it a moment, then try again.</p>
      <Button
        type="button"
        onClick={() => query.refetch()}
        disabled={query.isFetching}
        className="mt-3 h-11 px-6 font-mono"
      >
        {query.isFetching ? "Trying…" : "Try again"}
      </Button>
    </CardMessage>
  );
}

/** Something this member doesn't have is not a problem to tell them about. */
const isMissing = (error: unknown) =>
  isAxiosError(error) && [403, 404].includes(error.response?.status ?? 0);

/** One card that loads and fails on its own, so the rest of the page is never
 * held up or taken down by it. */
export function CardPart<T>({
  query,
  title,
  what,
  wide = false,
  children,
}: {
  query: Query<T>;
  /** The title of the card, also when it didn't load. */
  title: string;
  /** What didn't load, as the start of a sentence: "Your badges". */
  what: string;
  wide?: boolean;
  children: (data: T) => ReactNode;
}) {
  if (query.data !== undefined) return children(query.data);
  if (!query.error)
    return (
      <Skeleton
        aria-busy
        className={cn("h-64 w-full lg:w-auto", wide ? "lg:flex-[2]" : "lg:flex-1")}
      />
    );
  if (isMissing(query.error)) return null;
  return (
    <Card title={title} wide={wide}>
      <CardFailed what={what} query={query} />
    </Card>
  );
}
