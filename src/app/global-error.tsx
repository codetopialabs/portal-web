"use client";

import "./globals.css";
import { FullPageMessage } from "@/components/layout/FullPageMessage";
import { Button } from "@/components/ui/button";

// Shown when even the frame around every page fails, so it brings its own.
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body>
        <FullPageMessage
          illustration="oops"
          title="The portal didn't open"
          actions={
            <Button type="button" onClick={reset} className="h-11 px-6 font-mono">
              Try again
            </Button>
          }
        >
          Something went wrong on our side. Please try again later.
        </FullPageMessage>
      </body>
    </html>
  );
}
