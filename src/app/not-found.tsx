import Link from "next/link";
import { FullPageMessage } from "@/components/layout/FullPageMessage";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <FullPageMessage
      illustration="wrong-way"
      title="There's no page here"
      actions={
        <Button asChild className="h-11 px-6 font-mono">
          <Link href="/">Go to Home</Link>
        </Button>
      }
    >
      The link might be old, or the address has a typo.
    </FullPageMessage>
  );
}
