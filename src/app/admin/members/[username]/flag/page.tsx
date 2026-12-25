"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { FormActions, FormPage } from "@/components/forms/FormPage";
import { useAdminMember, useFlagMember } from "@/hooks/useAdmin";
import { composeFlagReason, FLAG_REASON_GROUPS } from "@/lib/flag-reasons";
import { cn } from "@/lib/utils";

function FlagMember() {
  const { username } = useParams<{ username: string }>();
  const router = useRouter();
  const { data: member, isError } = useAdminMember(username);
  const { mutate: flagMember, isPending } = useFlagMember();
  const [flagReasonIds, setFlagReasonIds] = useState<string[]>([]);
  const [customFlagChecked, setCustomFlagChecked] = useState(false);
  const [customFlagReason, setCustomFlagReason] = useState("");
  const backHref = `/admin/members/${username}`;

  // Also what gets stored on the flag and shown in the portal, so the admin is
  // previewing the real thing rather than an approximation of it.
  const flagPreview = composeFlagReason(flagReasonIds, customFlagChecked ? customFlagReason : "");

  function toggleFlagReason(id: string) {
    setFlagReasonIds((prev) => (prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!member || !flagPreview) return;
    flagMember(
      { id: member.id, reason: flagPreview },
      {
        onSuccess: () => {
          toast.success("Account flagged.");
          router.push(backHref);
        },
      }
    );
  }

  return (
    <FormPage
      backHref={backHref}
      backLabel={member?.fullName || username}
      title="Flag account"
      description="Tick everything this member needs to fix. They're emailed the list and asked to update their profile. Admins are notified once they do."
    >
      {isError ? (
        <p className="font-mono text-sm text-red-600">This member could not be loaded.</p>
      ) : member?.isFlagged ? (
        <p className="font-mono text-sm text-zinc-500">This account is already flagged.</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-5">
            {FLAG_REASON_GROUPS.map((group) => (
              <fieldset key={group.title} className="space-y-1.5">
                <legend className="mb-1.5 font-mono text-sm font-bold text-text-muted">
                  {group.title}
                </legend>
                {group.reasons.map((reason) => {
                  const checked = flagReasonIds.includes(reason.id);
                  return (
                    <label
                      key={reason.id}
                      className={cn(
                        "flex cursor-pointer items-start gap-2.5 border px-3 py-2 transition-colors",
                        checked
                          ? "border-red-300 bg-red-50/60"
                          : "border-transparent hover:bg-grey-50"
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleFlagReason(reason.id)}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded-none border-grey-300 text-red-600 focus:ring-0"
                      />
                      <span className="min-w-0">
                        <span className="block font-mono text-xs font-bold text-text-primary">
                          {reason.label}
                        </span>
                        <span className="mt-0.5 block font-mono text-xs leading-5 text-text-muted">
                          {reason.message}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </fieldset>
            ))}

            {/* Custom reason */}
            <fieldset className="space-y-1.5">
              <legend className="mb-1.5 font-mono text-sm font-bold text-text-muted">
                Something else
              </legend>
              <label
                className={cn(
                  "flex cursor-pointer items-start gap-2.5 border px-3 py-2 transition-colors",
                  customFlagChecked
                    ? "border-red-300 bg-red-50/60"
                    : "border-transparent hover:bg-grey-50"
                )}
              >
                <input
                  type="checkbox"
                  checked={customFlagChecked}
                  onChange={(e) => setCustomFlagChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded-none border-grey-300 text-red-600 focus:ring-0"
                />
                <span className="block font-mono text-xs font-bold text-text-primary">
                  Add a custom reason
                </span>
              </label>
              {customFlagChecked && (
                <textarea
                  id="flag-custom-reason"
                  value={customFlagReason}
                  onChange={(e) => setCustomFlagReason(e.target.value)}
                  placeholder="Written to the member exactly as typed — e.g. Your cover image is a screenshot of someone else's work."
                  rows={3}
                  className="w-full resize-none border border-grey-300 bg-white px-3 py-2.5 font-mono text-sm text-text-primary placeholder:text-text-muted focus:border-grey-900 focus:outline-none"
                />
              )}
            </fieldset>

            {flagPreview && (
              <div className="border border-grey-200 bg-grey-50 p-3">
                <p className="mb-1.5 font-mono text-sm font-bold text-text-muted">
                  What we email them
                </p>
                <p className="whitespace-pre-wrap font-mono text-xs leading-5 text-text-secondary">
                  {flagPreview}
                </p>
              </div>
            )}
          </div>
          <FormActions
            cancelHref={backHref}
            submitLabel="Flag account"
            pendingLabel="Flagging..."
            isPending={isPending}
            disabled={!member || !flagPreview}
          />
        </form>
      )}
    </FormPage>
  );
}

export default function FlagMemberPage() {
  return (
    <RouteGuard permission="users.flag">
      <FlagMember />
    </RouteGuard>
  );
}
