import type React from "react";
import { EmptyState } from "@/components/ui/empty-state";

/** A drawing and a few words on a page of its own, without the menu. */
export function FullPageMessage(props: Omit<React.ComponentProps<typeof EmptyState>, "compact">) {
  return (
    <main className="flex min-h-screen items-center bg-white px-4 py-12 sm:px-6">
      <EmptyState {...props} headingLevel="h1" className="mx-auto w-full max-w-2xl" />
    </main>
  );
}
