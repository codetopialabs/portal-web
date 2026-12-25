"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormActions } from "@/components/forms/FormPage";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUpdateTeam } from "@/hooks/useTeams";
import type { Team } from "@/services/teams.service";

// Mirrors WHAT_COUNTS_MAX_LENGTH on the backend Team model.
const WHAT_COUNTS_MAX = 200;

export function EditTeamForm({ team }: { team: Team }) {
  const router = useRouter();
  const { mutate: updateTeam, isPending } = useUpdateTeam(team.slug);

  const [name, setName] = useState(team.name);
  const [description, setDescription] = useState(team.description ?? "");
  const [whatCounts, setWhatCounts] = useState(team.whatCounts ?? "");
  const [isPrivate, setIsPrivate] = useState(team.isPrivate);
  const [nameError, setNameError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setNameError("Team name is required.");
      return;
    }

    updateTeam(
      {
        name: name.trim(),
        description: description.trim(),
        whatCounts: whatCounts.trim(),
        isPrivate,
      },
      { onSuccess: (saved) => router.push(`/teams/${saved.slug}`) }
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-1.5">
        <Label htmlFor="edit-name" className="font-mono text-sm font-semibold text-text-secondary">
          Team Name
        </Label>
        <Input
          id="edit-name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (nameError) setNameError("");
          }}
          className="h-10 rounded-none font-mono text-sm"
        />
        {nameError && <p className="font-mono text-xs text-red-500">{nameError}</p>}
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="edit-description"
          className="font-mono text-sm font-semibold text-text-secondary"
        >
          Description{" "}
          <span className="font-mono text-[10px] normal-case tracking-normal text-text-muted">
            (optional)
          </span>
        </Label>
        <textarea
          id="edit-description"
          rows={5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="block w-full resize-none rounded-none border border-grey-200 bg-white px-3 py-2 font-mono text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-grey-300 focus:ring-0"
        />
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="edit-what-counts"
          className="font-mono text-sm font-semibold text-text-secondary"
        >
          What counts as a contribution here{" "}
          <span className="font-mono text-[10px] normal-case tracking-normal text-text-muted">
            (optional)
          </span>
        </Label>
        <Input
          id="edit-what-counts"
          value={whatCounts}
          maxLength={WHAT_COUNTS_MAX}
          onChange={(e) => setWhatCounts(e.target.value)}
          placeholder="A published post on the community blog."
          className="h-10 rounded-none font-mono text-sm"
        />
        <p className="font-mono text-xs text-text-muted">
          One line, in your own words. Shown to people deciding whether to join. {whatCounts.length}
          /{WHAT_COUNTS_MAX}
        </p>
      </div>

      <div className="flex items-start gap-2.5">
        <input
          id="edit-isPrivate"
          type="checkbox"
          checked={isPrivate}
          onChange={(e) => setIsPrivate(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 rounded-none border-grey-300 text-grey-900 focus:ring-0"
        />
        <Label htmlFor="edit-isPrivate" className="font-mono text-sm text-text-secondary">
          Private team
          <span className="mt-0.5 block font-mono text-xs font-normal text-text-muted">
            Hidden from Browse Teams. Members can only join by invite.
          </span>
        </Label>
      </div>

      <FormActions
        cancelHref={`/teams/${team.slug}`}
        submitLabel="Save changes"
        pendingLabel="Saving..."
        isPending={isPending}
      />
    </form>
  );
}
