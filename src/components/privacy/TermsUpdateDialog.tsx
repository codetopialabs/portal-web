"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { LEGAL_CHANGES } from "@/data/legal";
import { useAcceptTerms } from "@/hooks/usePrivacy";
import { useTermsPrompt } from "@/hooks/useTermsPrompt";

/** Asks members who joined before the current terms to agree to them. */
export function TermsUpdateDialog() {
  const { isOpen, postpone } = useTermsPrompt();
  const accept = useAcceptTerms();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && postpone()}>
      <DialogContent className="sm:max-w-md" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>We updated our terms and privacy policy</DialogTitle>
          <DialogDescription>Please read them and tell us if you agree.</DialogDescription>
        </DialogHeader>
        <ul className="list-disc space-y-2 pl-5 font-mono text-sm leading-relaxed text-zinc-600">
          {LEGAL_CHANGES.map((change) => (
            <li key={change}>{change}</li>
          ))}
        </ul>
        <p className="font-mono text-sm">
          Read the{" "}
          <Link href="/terms" target="_blank" className="underline underline-offset-4">
            terms
          </Link>{" "}
          and the{" "}
          <Link href="/privacy" target="_blank" className="underline underline-offset-4">
            privacy policy
          </Link>
          .
        </p>
        <DialogFooter>
          <Button variant="outline" size="lg" onClick={postpone}>
            Not now
          </Button>
          <Button size="lg" disabled={accept.isPending} onClick={() => accept.mutate()}>
            {accept.isPending ? "Saving..." : "I agree"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
