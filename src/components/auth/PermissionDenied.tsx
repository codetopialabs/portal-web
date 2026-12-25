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
      art="lock"
      title="You can't open this page"
      headingLevel="h1"
      actions={
        <>
          <Button
            asChild
            className="h-11 rounded-none bg-white px-6 font-mono text-sm font-medium text-black hover:bg-zinc-200"
          >
            <Link href="/">Go to Home</Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            className="h-11 rounded-none border-zinc-700 bg-black px-6 font-mono text-sm font-medium text-white hover:border-zinc-500 hover:bg-zinc-900 hover:text-white"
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
          Access needed: <span className="font-medium text-white">{permission}</span>
        </p>
      )}
    </EmptyState>
  );

  return hasShell ? content : <DashboardShell>{content}</DashboardShell>;
}
