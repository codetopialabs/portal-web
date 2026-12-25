"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { ComposeEmail } from "@/components/emails/ComposeEmail";
import { FormPage } from "@/components/forms/FormPage";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminMember, useAdminMembers } from "@/hooks/useAdmin";
import { useEmailAudience } from "@/store/email-audience.store";

const loadError = (
  <p className="font-mono text-sm text-red-600">
    The members could not be loaded. Please refresh and try again.
  </p>
);

function EmailOneMember({ username }: { username: string }) {
  const { data: member, isError } = useAdminMember(username);
  const backHref = `/admin/members/${username}`;
  return (
    <FormPage backHref={backHref} backLabel={member?.fullName || username} title="Email member">
      {member ? (
        <ComposeEmail recipients={[member]} backHref={backHref} />
      ) : isError ? (
        loadError
      ) : (
        <Skeleton className="h-96 w-full rounded-none" />
      )}
    </FormPage>
  );
}

function EmailAudience() {
  const { memberIds, summary } = useEmailAudience();
  const { data: members, isError } = useAdminMembers();

  if (memberIds.length === 0) {
    return (
      <EmptyState
        art="mail"
        title="Choose who to email first"
        headingLevel="h1"
        actions={
          <Button
            asChild
            className="h-11 rounded-none bg-white px-6 font-mono text-sm text-black hover:bg-zinc-200"
          >
            <Link href="/admin/members">Go to Members</Link>
          </Button>
        }
      >
        Filter the members list to the people you want to reach, then choose Email members.
      </EmptyState>
    );
  }

  const chosen = new Set(memberIds);
  const recipients = members?.filter((member) => chosen.has(member.id));
  return (
    <FormPage backHref="/admin/members" backLabel="Members" title="Email members">
      {recipients ? (
        <ComposeEmail recipients={recipients} audienceSummary={summary} backHref="/admin/members" />
      ) : isError ? (
        loadError
      ) : (
        <Skeleton className="h-96 w-full rounded-none" />
      )}
    </FormPage>
  );
}

function NewEmail() {
  const username = useSearchParams().get("member");
  return username ? <EmailOneMember username={username} /> : <EmailAudience />;
}

export default function NewEmailPage() {
  return (
    <RouteGuard permission="emails.send">
      <Suspense>
        <NewEmail />
      </Suspense>
    </RouteGuard>
  );
}
