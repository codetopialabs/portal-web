import { formatRoleLabel } from "@/components/profile/utils";
import { DISCIPLINES } from "@/lib/profile-options";
import type { CommunityMember } from "@/services/user.service";

/** What each filter is set to, or "" when it is not in use. */
export interface MemberFilters {
  field: string;
  role: string;
  skill: string;
  level: string;
  team: string;
}

export const FILTER_NAMES = ["field", "role", "skill", "level", "team"] as const;

export type MemberOrder = "name" | "newest";

export function rolesOf(member: CommunityMember): string[] {
  const roles = [member.primaryRole, ...(member.communityRoles ?? [])]
    .filter((role) => role?.trim())
    .map(formatRoleLabel);
  return roles.length > 0 ? [...new Set(roles)] : ["Member"];
}

export const fieldLabel = (field: string) =>
  DISCIPLINES.find((one) => one.value === field)?.label ?? formatRoleLabel(field);

/** Every value in use, as options to pick from, in alphabetical order. */
export function optionsFor(values: string[], label = (value: string) => value) {
  return [...new Set(values.filter(Boolean))]
    .map((value) => ({ value, label: label(value) }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

export function newestFirst(members: CommunityMember[]): CommunityMember[] {
  return [...members].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt));
}

export function findMembers(
  members: CommunityMember[],
  search: string,
  { field, role, skill, level, team }: MemberFilters
): CommunityMember[] {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return members.filter((member) => {
    const roles = rolesOf(member);
    if (field && member.discipline !== field) return false;
    if (role && !roles.includes(role)) return false;
    if (skill && !member.skills.includes(skill)) return false;
    if (level && member.experienceLevel !== level) return false;
    if (team && !member.teams?.some((one) => one.slug === team)) return false;
    const text = [
      member.fullName,
      member.username,
      member.currentRole,
      member.location,
      member.discipline && fieldLabel(member.discipline),
      ...roles,
      ...(member.teams ?? []).map((one) => one.name),
      ...member.skills,
    ]
      .join(" ")
      .toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
