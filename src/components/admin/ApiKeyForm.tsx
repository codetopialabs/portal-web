"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { PermissionPicker } from "@/components/admin/PermissionPicker";
import { SecretField } from "@/components/admin/SecretField";
import { FormActions, FormPage } from "@/components/forms/FormPage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateApiKey, useUpdateApiKey } from "@/hooks/useApiKeys";
import type { ApiKey, CreatedApiKey } from "@/types/api-keys.types";

const LIST = "/admin/api-keys";

/** Creates a key, or edits `editing` when it is given. Editing never changes
 * the secret, so whatever uses the key keeps working. */
export function ApiKeyForm({ editing }: { editing?: ApiKey }) {
  const router = useRouter();
  const createKey = useCreateApiKey();
  const updateKey = useUpdateApiKey();
  const [name, setName] = useState(editing?.name ?? "");
  const [selected, setSelected] = useState<string[]>(editing?.permissions ?? []);
  const [created, setCreated] = useState<CreatedApiKey | null>(null);

  const unchanged =
    !!editing &&
    name.trim() === editing.name &&
    selected.length === editing.permissions.length &&
    selected.every((s) => editing.permissions.includes(s));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || selected.length === 0) return;
    const data = { name: name.trim(), permissions: selected };
    if (editing) {
      updateKey.mutate(
        { id: editing.id, data },
        {
          onSuccess: () => {
            toast.success("API key updated.");
            router.push(LIST);
          },
        }
      );
    } else {
      createKey.mutate(data, { onSuccess: setCreated });
    }
  }

  if (created) {
    return (
      <FormPage
        backHref={LIST}
        backLabel="API keys"
        title="Copy your key now"
        description={`This is the only time the secret for ${created.name} is shown. Store it somewhere safe before you leave this page.`}
      >
        <div className="space-y-8">
          <SecretField label="Secret key" value={created.key} secret />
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
      backLabel="API keys"
      title={editing ? "Edit API key" : "Create API key"}
      description={
        editing
          ? "The secret stays the same, so nothing using this key needs updating. You can only add permissions you have yourself."
          : "You can only give a key permissions you have yourself. The secret is shown once."
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-1.5">
          <Label htmlFor="api-key-name" className="font-mono text-sm font-medium text-zinc-600">
            Name
          </Label>
          <Input
            id="api-key-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Discord bot"
            className="h-10 rounded-none border-zinc-300 font-mono text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between font-mono text-sm">
            <span className="font-medium text-zinc-600">Permissions</span>
            <span className="text-zinc-500">{selected.length} selected</span>
          </div>
          <PermissionPicker selected={selected} onChange={setSelected} />
        </div>
        <FormActions
          cancelHref={LIST}
          submitLabel={editing ? "Save changes" : "Create key"}
          pendingLabel={editing ? "Saving..." : "Creating..."}
          isPending={createKey.isPending || updateKey.isPending}
          disabled={!name.trim() || selected.length === 0 || unchanged}
        />
      </form>
    </FormPage>
  );
}
