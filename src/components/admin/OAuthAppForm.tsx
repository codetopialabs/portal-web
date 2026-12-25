"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { SecretField } from "@/components/admin/SecretField";
import { FormActions, FormPage } from "@/components/forms/FormPage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateOAuthApp, useUpdateOAuthApp } from "@/hooks/useOAuthApps";
import type { CreatedOAuthApp, OAuthApp } from "@/types/oauth-apps.types";

const LIST = "/admin/oauth-apps";

/** Creates an app, or edits `editing` when it is given. */
export function OAuthAppForm({ editing }: { editing?: OAuthApp }) {
  const router = useRouter();
  const createApp = useCreateOAuthApp();
  const updateApp = useUpdateOAuthApp();
  const [name, setName] = useState(editing?.name ?? "");
  const [redirectUris, setRedirectUris] = useState(
    editing?.redirectUris ?? editing?.redirect_uris ?? ""
  );
  const [created, setCreated] = useState<CreatedOAuthApp | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !redirectUris.trim()) return;
    const data = { name: name.trim(), redirect_uris: redirectUris.trim() };
    if (editing) {
      updateApp.mutate(
        { id: editing.id, data },
        {
          onSuccess: () => {
            toast.success("OAuth app updated.");
            router.push(LIST);
          },
        }
      );
    } else {
      createApp.mutate(data, { onSuccess: setCreated });
    }
  }

  if (created) {
    return (
      <FormPage
        backHref={LIST}
        backLabel="OAuth apps"
        title="Copy the secret now"
        description={`This is the only time the secret for ${created.name} is shown. Store it somewhere safe before you leave this page.`}
      >
        <div className="space-y-6">
          <SecretField label="Client ID" value={created.clientId ?? created.client_id ?? ""} />
          <SecretField
            label="Client secret"
            value={created.rawSecret ?? created.raw_secret ?? ""}
            secret
          />
          <Button asChild className="h-10 rounded-none px-6 font-mono text-sm">
            <Link href={LIST}>I've saved it</Link>
          </Button>
        </div>
      </FormPage>
    );
  }

  return (
    <FormPage
      backHref={LIST}
      backLabel="OAuth apps"
      title={editing ? "Edit OAuth app" : "Create OAuth app"}
      description={
        editing
          ? undefined
          : "Lets another site sign people in with their Codetopia account. The secret is shown once."
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-1.5">
          <Label htmlFor="app-name" className="font-mono text-sm font-medium text-zinc-600">
            Name
          </Label>
          <Input
            id="app-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Community website"
            className="h-10 rounded-none border-zinc-300 font-mono text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="redirect-uris" className="font-mono text-sm font-medium text-zinc-600">
            Redirect addresses
          </Label>
          <Input
            id="redirect-uris"
            value={redirectUris}
            onChange={(e) => setRedirectUris(e.target.value)}
            placeholder="https://example.com/api/auth/callback"
            className="h-10 rounded-none border-zinc-300 font-mono text-sm"
          />
          <p className="font-mono text-xs text-zinc-500">
            Where people return after they approve access. Separate several with spaces.
          </p>
        </div>
        <FormActions
          cancelHref={LIST}
          submitLabel={editing ? "Save changes" : "Create app"}
          pendingLabel={editing ? "Saving..." : "Creating..."}
          isPending={createApp.isPending || updateApp.isPending}
          disabled={!name.trim() || !redirectUris.trim()}
        />
      </form>
    </FormPage>
  );
}
