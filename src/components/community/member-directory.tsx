"use client";

import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { plural } from "@/components/insights/format";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import type { CommunityMember } from "@/services/user.service";
import { useUserStore } from "@/store/user.store";
import { MemberCard } from "./member-card";
import {
  FILTER_NAMES,
  fieldLabel,
  findMembers,
  type MemberFilters,
  type MemberOrder,
  newestFirst,
  optionsFor,
  rolesOf,
} from "./member-directory-utils";

const PAGE_SIZE = 24;

const FILTERS = [
  { name: "field", label: "Specialty", any: "Any specialty" },
  { name: "role", label: "Role", any: "Any role" },
  { name: "skill", label: "Skill", any: "Any skill" },
  { name: "level", label: "Level", any: "Any level" },
  { name: "team", label: "Team", any: "Any team" },
] as const;

/** Every member, to search and filter. The filters are in the address, so a
 * list such as everyone in one team can be shared. */
export function MemberDirectory({ members }: { members: CommunityMember[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const myId = useUserStore((state) => state.profile?.id);
  const [search, setSearch] = useState("");
  const [order, setOrder] = useState<MemberOrder>("name");
  const [shown, setShown] = useState(PAGE_SIZE);

  const filters = Object.fromEntries(
    FILTER_NAMES.map((name) => [name, params.get(name) ?? ""])
  ) as unknown as MemberFilters;
  const isFiltered = search !== "" || FILTER_NAMES.some((name) => filters[name]);

  const options = useMemo(
    () => ({
      field: optionsFor(
        members.map((member) => member.discipline),
        fieldLabel
      ),
      role: optionsFor(members.flatMap(rolesOf)),
      skill: optionsFor(members.flatMap((member) => member.skills)),
      level: optionsFor(members.map((member) => member.experienceLevel)),
      team: Object.values(
        Object.fromEntries(
          members
            .flatMap((member) => member.teams ?? [])
            .map((team) => [team.slug, { value: team.slug, label: team.name }])
        )
      ).sort((a, b) => a.label.localeCompare(b.label)),
    }),
    [members]
  );

  const found = findMembers(members, search, filters);
  const sorted = order === "newest" ? newestFirst(found) : found;

  const setFilter = (name: keyof MemberFilters, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setShown(PAGE_SIZE);
    router.replace(next.size > 0 ? `${pathname}?${next}` : pathname, { scroll: false });
  };

  const clearAll = () => {
    setSearch("");
    setShown(PAGE_SIZE);
    router.replace(pathname, { scroll: false });
  };

  return (
    <section aria-labelledby="find-members" className="pt-8">
      <h2 id="find-members" className="font-sans text-2xl font-bold tracking-tight text-zinc-950">
        Find someone
      </h2>

      <div className="relative mt-4">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500"
        />
        <Input
          type="search"
          aria-label="Search members"
          placeholder="Search by name, skill, team or place"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setShown(PAGE_SIZE);
          }}
          className="h-11 rounded-none border-grey-300 bg-white pl-10 font-mono text-sm hover:border-zinc-950 focus-visible:border-zinc-950 focus-visible:ring-0"
        />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:flex xl:*:min-w-0 xl:*:flex-1">
        {FILTERS.map(
          ({ name, label, any }) =>
            options[name].length > 1 && (
              <Combobox
                key={name}
                aria-label={label}
                size="lg"
                clearable
                value={filters[name]}
                onValueChange={(value) => setFilter(name, value)}
                placeholder={any}
                options={options[name]}
              />
            )
        )}
        <Combobox<MemberOrder>
          aria-label="Order"
          size="lg"
          value={order}
          onValueChange={setOrder}
          options={[
            { value: "name", label: "A to Z" },
            { value: "newest", label: "Newest first" },
          ]}
        />
      </div>

      <p role="status" className="sr-only">
        {isFiltered && plural(found.length, "member")}
      </p>
      {isFiltered && found.length > 0 && (
        <button
          type="button"
          onClick={clearAll}
          className="mt-4 font-mono text-sm text-zinc-950 underline underline-offset-4"
        >
          Clear filters
        </button>
      )}

      {found.length === 0 ? (
        <EmptyState
          illustration="empty-box"
          title="No one matches"
          headingLevel="h3"
          className="mt-5"
          actions={
            <Button type="button" onClick={clearAll} className="h-11 px-6 font-mono">
              Clear filters
            </Button>
          }
        >
          Try fewer filters, or another way to spell the name.
        </EmptyState>
      ) : (
        <ul className="mt-5 grid gap-4 md:grid-cols-2">
          {sorted.slice(0, shown).map((member) => (
            <li key={member.id} className="min-w-0">
              <MemberCard member={member} isYou={member.id === myId} />
            </li>
          ))}
        </ul>
      )}

      {found.length > shown && (
        <Button
          type="button"
          variant="outline"
          onClick={() => setShown(shown + PAGE_SIZE)}
          className="mt-6 h-11 w-full rounded-none border-zinc-950 bg-white font-mono text-sm"
        >
          Show more members
        </Button>
      )}
    </section>
  );
}
