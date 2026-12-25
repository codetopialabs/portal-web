"use client";

import { FullPageMessage } from "@/components/layout/FullPageMessage";
import { Button } from "@/components/ui/button";

export default function PageError({ reset }: { error: Error; reset: () => void }) {
  return (
    <FullPageMessage
      illustration="oops"
      title="This page tripped over"
      actions={
        <>
          <Button type="button" onClick={reset} className="h-11 px-6 font-mono">
            Try again
          </Button>
          <Button asChild variant="outline" className="h-11 px-6 font-mono">
            {/* A full load, so nothing broken is carried along. */}
            <a href="/">Go to Home</a>
          </Button>
        </>
      }
    >
      Something went wrong on our side. The rest of the portal still works.
    </FullPageMessage>
  );
}
