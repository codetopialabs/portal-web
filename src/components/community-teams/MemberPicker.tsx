"use client";

import { useEffect, useState } from "react";
import { Combobox } from "@/components/ui/combobox";
import { useCommunityMembers } from "@/hooks/useCommunityMembers";
import { getAvatarUrl } from "@/lib/utils";
import type { PersonSummary } from "@/services/community-teams.service";

// Pick one member by searching the directory. Used for a team's lead and
// deputy. Search runs on the server, debounced, so the list is never the
// whole community.

interface MemberPickerProps {
  id?: string;
  value: PersonSummary | null;
  onChange: (person: PersonSummary | null) => void;
  /** A member that must not be offered, e.g. the lead when picking the deputy. */
  excludeId?: string | null;
  placeholder?: string;
  disabled?: boolean;
}

export function MemberPicker({
  id,
  value,
  onChange,
  excludeId,
  placeholder = "Search members",
  disabled,
}: MemberPickerProps) {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: results, isLoading } = useCommunityMembers(debounced || undefined, {
    onboardedOnly: true,
  });
  const members = (results ?? []).filter((m) => m.id !== excludeId).slice(0, 12);

  return (
    <Combobox
      id={id}
      value={value?.id}
      selected={value && { value: value.id, label: `${value.fullName} (@${value.username})` }}
      onValueChange={(memberId) => {
        const member = members.find((m) => m.id === memberId);
        onChange(
          member ? { id: member.id, username: member.username, fullName: member.fullName } : null
        );
      }}
      onSearch={setSearch}
      options={members.map((member) => ({
        value: member.id,
        label: member.fullName,
        description: `@${member.username}`,
        image: getAvatarUrl(member.profilePictureUrl, member.fullName),
      }))}
      loading={isLoading || search.trim() !== debounced}
      placeholder={placeholder}
      searchPlaceholder="Type a name or username"
      emptyText="No members found."
      clearable
      disabled={disabled}
    />
  );
}
