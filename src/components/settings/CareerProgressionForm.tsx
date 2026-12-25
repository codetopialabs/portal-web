"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormActions } from "@/components/forms/FormPage";
import { Combobox } from "@/components/ui/combobox";
import { DatePicker } from "@/components/ui/date-picker";
import { Label } from "@/components/ui/label";
import {
  useEligibleRoles,
  useSubmitCareerProgression,
  useUpdateCareerProgression,
} from "@/hooks/useCareerProgressions";
import { useMyTeams } from "@/hooks/useTeams";
import type { CareerProgression } from "@/types/career-progressions.types";

const _inputStyles =
  "h-11 rounded-none border-zinc-200 bg-white px-3 font-mono text-sm placeholder:text-zinc-400 focus-visible:ring-0 focus-visible:border-zinc-900";
const labelStyles = "font-mono text-sm font-medium text-zinc-600";

function articleFor(word: string): "a" | "an" {
  return /^[aeiou]/i.test(word) ? "an" : "a";
}

function getDescriptionPlaceholder(
  roleName: string,
  teamName: string | undefined,
  isCurrent: boolean
): string {
  if (!roleName) return "Describe your role and what you did.";
  const tense = isCurrent ? "do" : "did";
  const subject = `${articleFor(roleName)} ${roleName}`;
  return teamName
    ? `What ${tense} you do as ${subject} in ${teamName}?`
    : `What ${tense} you do as ${subject}?`;
}

interface FormValues {
  title: string;
  teamId: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
}

/** Adds an entry, or edits `editing` when it is given. */
export function CareerProgressionForm({ editing }: { editing?: CareerProgression }) {
  const router = useRouter();
  const submitMutation = useSubmitCareerProgression();
  const updateMutation = useUpdateCareerProgression();
  const isPending = submitMutation.isPending || updateMutation.isPending;

  const { data: progressionRoles = [] } = useEligibleRoles();

  const { data: myTeams = [] } = useMyTeams();
  const ledTeams = useMemo(
    () => myTeams.filter((t) => t.role === "lead" || t.role === "owner"),
    [myTeams]
  );

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      title: editing?.title ?? "",
      teamId: editing?.team ?? "",
      startDate: editing?.startDate ?? "",
      endDate: editing?.endDate ?? "",
      isCurrent: editing ? !editing.endDate : false,
      description: editing?.description ?? "",
    },
  });

  const isCurrent = watch("isCurrent");
  const selectedTitle = watch("title");
  const selectedRole = progressionRoles.find((r) => r.displayName === selectedTitle);
  const teamRequirement = selectedRole?.teamRequirement ?? "none";
  const showTeamField = teamRequirement !== "none";
  const teamIsRequired = teamRequirement === "required";
  const eligibleTeams = selectedRole?.teamRoleRequirement === "lead_or_owner" ? ledTeams : myTeams;
  const selectedTeamName = eligibleTeams.find((t) => t.id === watch("teamId"))?.name;
  const descriptionPlaceholder = getDescriptionPlaceholder(
    selectedTitle,
    showTeamField ? selectedTeamName : undefined,
    isCurrent
  );

  function handleIsCurrentChange(checked: boolean) {
    setValue("isCurrent", checked);
    if (checked) setValue("endDate", "");
  }

  function handleTitleChange(value: string) {
    setValue("title", value);
    // Switching away from a team-requiring role (or to one) invalidates
    // whatever was previously picked in the team select.
    setValue("teamId", "");
  }

  async function onSubmit(data: FormValues) {
    if (!data.title) {
      setError("title", { message: "Please select a role." });
      return;
    }
    if (teamIsRequired && !data.teamId) {
      setError("teamId", { message: "Please select a team." });
      return;
    }

    const payload = {
      title: data.title.trim(),
      // Not gated on showTeamField: teamId is already cleared by
      // handleTitleChange whenever the role changes, so it only ever holds a
      // stale value when the role can't be resolved from the fetched list at
      // all (e.g. editing an entry whose role was since disabled) — in that
      // case we want to preserve it, not silently null it out.
      teamId: data.teamId || null,
      startDate: data.startDate,
      endDate: data.isCurrent ? null : data.endDate.trim() || null,
      description: data.description.trim(),
    };
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, data: payload });
        toast.success("Entry updated, back in review queue.");
      } else {
        await submitMutation.mutateAsync(payload);
        toast.success("Career progression submitted for review.");
      }
      router.push("/settings/career");
    } catch {
      // Axios interceptor already surfaces the error toast.
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="title" className={labelStyles}>
          Role <span className="text-red-400">*</span>
        </Label>
        <Combobox
          id="title"
          value={selectedTitle || undefined}
          onValueChange={handleTitleChange}
          options={progressionRoles.map((role) => ({
            value: role.displayName,
            label: role.displayName,
          }))}
          placeholder="Select a role"
          size="lg"
        />
        {progressionRoles.length === 0 && (
          <p className="font-mono text-xs text-zinc-400">
            No roles are available yet — ask an admin to add one in Roles.
          </p>
        )}
        {errors.title && <p className="font-mono text-xs text-red-500">{errors.title.message}</p>}
      </div>

      {/* Team — only for roles that accept/require one */}
      {showTeamField && (
        <div className="space-y-2">
          <Label htmlFor="teamId" className={labelStyles}>
            Team
            {teamIsRequired ? (
              <span className="text-red-400">*</span>
            ) : (
              <span className="ml-1 normal-case text-zinc-400">(optional)</span>
            )}
          </Label>
          <Combobox
            id="teamId"
            value={watch("teamId") || undefined}
            onValueChange={(v) => setValue("teamId", v)}
            options={eligibleTeams.map((team) => ({
              value: team.id,
              label: `${team.name} (${
                team.role === "owner" ? "Owner" : team.role === "lead" ? "Lead" : "Member"
              })`,
            }))}
            placeholder="Select a team"
            size="lg"
            clearable={!teamIsRequired}
          />
          {teamIsRequired && eligibleTeams.length === 0 && (
            <p className="font-mono text-xs text-amber-600">
              You aren't a Lead or Owner of any team yet, so this role can't be submitted.
            </p>
          )}
          {errors.teamId && (
            <p className="font-mono text-xs text-red-500">{errors.teamId.message}</p>
          )}
        </div>
      )}

      {/* Date range */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="startDate" className={labelStyles}>
            Start <span className="text-red-400">*</span>
          </Label>
          <Controller
            name="startDate"
            control={control}
            rules={{ required: "Start date is required." }}
            render={({ field }) => (
              <DatePicker
                id="startDate"
                size="lg"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                invalid={!!errors.startDate}
              />
            )}
          />
          {errors.startDate && (
            <p className="font-mono text-xs text-red-500">{errors.startDate.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="endDate" className={labelStyles}>
            End
            <span className="ml-1 normal-case text-zinc-400">(optional)</span>
          </Label>
          <Controller
            name="endDate"
            control={control}
            rules={{
              validate: (val) => {
                if (isCurrent || !val) return true;
                const start = watch("startDate");
                if (start && val < start) return "Must be after start.";
                return true;
              },
            }}
            render={({ field }) => (
              <DatePicker
                id="endDate"
                size="lg"
                clearable
                disabled={isCurrent}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                min={watch("startDate") || undefined}
                invalid={!!errors.endDate}
              />
            )}
          />
          {errors.endDate && (
            <p className="font-mono text-xs text-red-500">{errors.endDate.message}</p>
          )}
        </div>
      </div>

      {/* Current position toggle */}
      <label
        htmlFor="isCurrent"
        className="flex cursor-pointer items-center gap-2.5 border border-zinc-200 px-3 py-2.5"
      >
        <input
          id="isCurrent"
          type="checkbox"
          checked={isCurrent}
          onChange={(e) => handleIsCurrentChange(e.target.checked)}
          className="h-4 w-4 shrink-0 rounded-none border-zinc-300 text-zinc-950 focus:ring-0"
        />
        <span className="font-mono text-xs font-bold text-zinc-700">
          I'm currently at this position
        </span>
      </label>

      {/* Description */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="description" className={labelStyles}>
            Description <span className="text-red-400">*</span>
          </Label>
          <span className="font-mono text-[10px] text-zinc-400">
            {watch("description")?.length ?? 0} / 500
          </span>
        </div>
        <textarea
          id="description"
          placeholder={descriptionPlaceholder}
          maxLength={500}
          className="min-h-28 w-full resize-none rounded-none border border-zinc-200 bg-white px-3 py-2.5 font-mono text-sm placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
          {...register("description", {
            maxLength: 500,
            validate: (val) =>
              val.trim().length > 0 || "Please describe what you did in this role.",
          })}
        />
        {errors.description && (
          <p className="font-mono text-xs text-red-500">{errors.description.message}</p>
        )}
      </div>

      <FormActions
        cancelHref="/settings/career"
        submitLabel={editing ? "Save changes" : "Submit for review"}
        pendingLabel={editing ? "Saving..." : "Submitting..."}
        isPending={isPending}
        disabled={progressionRoles.length === 0 || (teamIsRequired && eligibleTeams.length === 0)}
      />
    </form>
  );
}
