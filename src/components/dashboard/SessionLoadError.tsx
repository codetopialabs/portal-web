import { FullPageMessage } from "@/components/layout/FullPageMessage";
import { Button } from "@/components/ui/button";

export function SessionLoadError({
  onReset,
  onRetry,
}: {
  onReset: () => void;
  onRetry: () => void;
}) {
  return (
    <FullPageMessage
      illustration="oops"
      title="Your account didn't load"
      actions={
        <>
          <Button type="button" onClick={() => onRetry()} className="h-11 px-6 font-mono">
            Try again
          </Button>
          <Button type="button" variant="outline" onClick={onReset} className="h-11 px-6 font-mono">
            Sign in again
          </Button>
        </>
      }
    >
      Something went wrong on our side. You're still signed in, so give it a moment and try again.
    </FullPageMessage>
  );
}
