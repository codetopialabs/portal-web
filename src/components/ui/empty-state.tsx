import type React from "react";
import { Button } from "@/components/ui/button";
import { Illustration, type IllustrationName } from "@/components/ui/illustration";
import { cn } from "@/lib/utils";

/** For a list with nothing in it yet, or a page that can't be shown. The
 * drawing stands on the floor of a grey band, with the words below it.
 * `compact` puts them side by side, for a list inside a page. */
export function EmptyState({
  illustration,
  title,
  headingLevel: Heading = "h2",
  children,
  actions,
  compact = false,
  className,
}: {
  illustration: IllustrationName;
  title: string;
  headingLevel?: "h1" | "h2" | "h3";
  children?: React.ReactNode;
  actions?: React.ReactNode;
  compact?: boolean;
  className?: string;
}) {
  return (
    <section
      className={cn("border border-zinc-950 bg-white", compact && "flex items-stretch", className)}
    >
      <div
        className={cn(
          "flex overflow-hidden bg-grey-100",
          compact
            ? "w-32 shrink-0 items-end justify-center border-r border-zinc-950 px-3 pt-4 sm:w-44"
            : "border-b border-zinc-950 px-6 pt-8 sm:px-10"
        )}
      >
        <Illustration
          name={illustration}
          className={compact ? "h-auto w-full" : "h-44 w-auto sm:h-56"}
        />
      </div>
      <div
        className={cn(
          compact ? "min-w-0 flex-1 self-center px-5 py-5 sm:px-6" : "px-6 py-8 sm:px-10"
        )}
      >
        <Heading
          className={cn(
            "font-sans font-bold tracking-tight text-zinc-950",
            compact ? "text-lg" : "text-2xl"
          )}
        >
          {title}
        </Heading>
        {children && (
          <div
            className={cn(
              "max-w-xl font-mono text-zinc-600",
              compact ? "mt-1 text-sm leading-6" : "mt-2 text-base leading-7"
            )}
          >
            {children}
          </div>
        )}
        {actions && (
          <div className={cn("flex flex-wrap items-center gap-3", compact ? "mt-4" : "mt-6")}>
            {actions}
          </div>
        )}
      </div>
    </section>
  );
}

/** For a list that didn't load, so it never looks like an empty one. */
export function LoadError({
  what,
  onRetry,
  isRetrying = false,
  compact,
}: {
  /** What didn't load, as the start of a sentence: "Your certificates". */
  what: string;
  onRetry: () => void;
  isRetrying?: boolean;
  compact?: boolean;
}) {
  return (
    <EmptyState
      illustration="oops"
      title={`${what} didn't load`}
      compact={compact}
      actions={
        <Button
          type="button"
          onClick={() => onRetry()}
          disabled={isRetrying}
          className="h-11 px-6 font-mono"
        >
          {isRetrying ? "Trying…" : "Try again"}
        </Button>
      }
    >
      Something went wrong on our side. Give it a moment, then try again.
    </EmptyState>
  );
}
