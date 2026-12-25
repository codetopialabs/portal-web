"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/Shell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export function PermissionDenied({ permission }: { permission?: string }) {
  const router = useRouter();
  // The admin layout already draws the menu around the page.
  const pathname = usePathname();
  const hasShell = /^\/admin(\/|$)/.test(pathname);

  const content = (
    <EmptyState
      illustration="wrong-way"
      title="You can't open this page"
      headingLevel="h1"
      actions={
        <>
          <Button
            asChild
            className="h-11 rounded-none bg-zinc-950 px-6 font-mono text-sm font-medium text-white hover:bg-zinc-800"
          >
            <Link href="/">Go to Home</Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            className="h-11 rounded-none px-6 font-mono text-sm font-medium"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go back
          </Button>
        </>
      }
    >
      <p>
        It's only for people with a certain role. If you need it for your work in the community, ask
        an admin to give you access.
      </p>
      {permission && (
        <p className="mt-4 text-sm">
          Access needed: <span className="font-medium text-zinc-950">{permission}</span>
        </p>
      )}
    </EmptyState>
  );

  return hasShell ? content : <DashboardShell>{content}</DashboardShell>;
}
