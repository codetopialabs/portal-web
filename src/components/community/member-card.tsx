import { MapPin } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { PiGithubLogo, PiGlobeSimple, PiLinkedinLogo, PiXLogo } from "react-icons/pi";
import { daysSince, formatMonthYear } from "@/components/insights/format";
import { getAvatarUrl, sanitizeHandle } from "@/lib/utils";
import type { CommunityMember } from "@/services/user.service";
import { normalizeUrl } from "@/utils/url";
import { fieldLabel, rolesOf } from "./member-directory-utils";

const SKILLS_SHOWN = 5;
const NEW_FOR_DAYS = 30;

function linksOf(member: CommunityMember) {
  const { githubHandle, linkedinUrl, twitterHandle, websiteUrl } = member;
  return [
    githubHandle && {
      label: "GitHub",
      href: `https://github.com/${sanitizeHandle(githubHandle)}`,
      Icon: PiGithubLogo,
    },
    linkedinUrl && { label: "LinkedIn", href: normalizeUrl(linkedinUrl), Icon: PiLinkedinLogo },
    twitterHandle && {
      label: "X",
      href: `https://x.com/${sanitizeHandle(twitterHandle)}`,
      Icon: PiXLogo,
    },
    websiteUrl && { label: "Website", href: normalizeUrl(websiteUrl), Icon: PiGlobeSimple },
  ].filter((link) => link !== "" && link != null);
}

/** Only says what the member filled in. The whole card opens their profile,
 * apart from the links in it. */
export function MemberCard({ member, isYou }: { member: CommunityMember; isYou: boolean }) {
  const roles = rolesOf(member).filter((role) => role !== "Member");
  const field = member.discipline && fieldLabel(member.discipline);
  const teams = member.teams ?? [];
  const skills = member.skills.slice(0, SKILLS_SHOWN);
  const more = member.skills.length - skills.length;
  const links = linksOf(member);
  const tag = isYou ? "You" : daysSince(member.joinedAt) < NEW_FOR_DAYS ? "New" : null;

  return (
    <article className="group relative flex h-full flex-col border border-zinc-200 bg-white p-5 font-mono transition-colors focus-within:border-zinc-950 hover:border-zinc-950 sm:p-6">
      <div className="flex items-start gap-4">
        {/* biome-ignore lint/performance/noImgElement: user-provided image */}
        <img
          src={getAvatarUrl(member.profilePictureUrl, member.fullName)}
          alt=""
          loading="lazy"
          className="h-16 w-16 shrink-0 bg-grey-100 object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-sans text-lg font-bold tracking-tight text-zinc-950 group-hover:underline group-hover:underline-offset-4">
              <Link
                href={`/@${member.username}`}
                className="outline-none after:absolute after:inset-0"
              >
                {member.fullName}
              </Link>
            </h3>
            {tag && (
              <span className="shrink-0 border border-zinc-950 px-1.5 py-0.5 text-xs leading-none text-zinc-950">
                {tag}
              </span>
            )}
          </div>
          <p className="truncate text-sm text-zinc-500">@{member.username}</p>
          {member.currentRole?.trim() && (
            <p className="mt-0.5 truncate text-sm text-zinc-800">{member.currentRole}</p>
          )}
        </div>
      </div>

      {member.bio?.trim() && (
        <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-zinc-700">{member.bio}</p>
      )}

      <dl className="mt-4 space-y-1.5 text-sm">
        {field && <Fact name="Specialty">{field}</Fact>}
        {member.experienceLevel && <Fact name="Level">{member.experienceLevel}</Fact>}
        {teams.length > 0 && (
          <Fact name={teams.length > 1 ? "Teams" : "Team"}>
            {teams.map((team) => team.name).join(", ")}
          </Fact>
        )}
        {roles.length > 0 && (
          <Fact name={roles.length > 1 ? "Roles" : "Role"}>{roles.join(", ")}</Fact>
        )}
        <Fact name="Joined">{formatMonthYear(member.joinedAt)}</Fact>
      </dl>

      {skills.length > 0 && (
        <ul aria-label="Skills" className="mt-4 flex flex-wrap items-center gap-1.5 text-xs">
          {skills.map((skill) => (
            <li key={skill} className="max-w-40 truncate bg-grey-200 px-2 py-1 text-zinc-800">
              {skill}
            </li>
          ))}
          {more > 0 && <li className="text-zinc-500">and {more} more</li>}
        </ul>
      )}

      {(member.location || links.length > 0) && (
        <div className="mt-auto pt-5">
          <div className="flex min-h-8 items-center justify-between gap-4 border-t border-zinc-200 pt-3 text-sm text-zinc-500">
            <span className="flex min-w-0 items-center gap-1.5">
              {member.location && (
                <>
                  <MapPin aria-hidden className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{member.location}</span>
                </>
              )}
            </span>
            <span className="relative -mr-2 flex shrink-0">
              {links.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={label}
                  aria-label={`${member.fullName} on ${label}`}
                  className="p-2 text-zinc-500 transition-colors hover:text-zinc-950 focus-visible:text-zinc-950"
                >
                  <Icon aria-hidden className="h-[18px] w-[18px]" />
                </a>
              ))}
            </span>
          </div>
        </div>
      )}
    </article>
  );
}

function Fact({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <dt className="w-20 shrink-0 text-zinc-500">{name}</dt>
      <dd className="min-w-0 truncate text-zinc-950">{children}</dd>
    </div>
  );
}
