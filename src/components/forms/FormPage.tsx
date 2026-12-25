import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import type React from "react";
import { Button } from "@/components/ui/button";

/** The frame around every page where someone fills in a form. */
export function FormPage({
  backHref,
  backLabel,
  title,
  description,
  children,
}: {
  backHref: string;
  backLabel: string;
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-2xl pb-20">
      <Link
        href={backHref}
        className="inline-flex items-center gap-2 font-mono text-sm text-zinc-500 transition-colors hover:text-zinc-950"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {backLabel}
      </Link>
      <header className="mt-6 border-b border-zinc-200 pb-6">
        <h1 className="font-sans text-4xl font-bold tracking-tight text-zinc-950">{title}</h1>
        {description && (
          <p className="mt-2 font-mono text-sm leading-6 text-zinc-500">{description}</p>
        )}
      </header>
      <div className="mt-8">{children}</div>
    </div>
  );
}

export function FormActions({
  cancelHref,
  submitLabel,
  pendingLabel,
  isPending,
  disabled,
}: {
  cancelHref: string;
  submitLabel: string;
  pendingLabel: string;
  isPending: boolean;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-end gap-3 border-t border-zinc-200 pt-6">
      <Button asChild variant="outline" className="h-10 rounded-none font-mono text-sm">
        <Link href={cancelHref}>Cancel</Link>
      </Button>
      <Button
        type="submit"
        disabled={isPending || disabled}
        className="h-10 rounded-none bg-zinc-950 px-6 font-mono text-sm font-medium text-white hover:bg-zinc-800"
      >
        {isPending && <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />}
        {isPending ? pendingLabel : submitLabel}
      </Button>
    </div>
  );
}
