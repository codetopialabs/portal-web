import { MapPin } from "lucide-react";
import Link from "next/link";
import { PiGithubLogo, PiGlobeSimple, PiLinkedinLogo, PiXLogo } from "react-icons/pi";
import { daysSince } from "@/components/insights/format";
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

/** A few short lines, the same ones for everybody, so a profile with little
 * filled in doesn't leave a hole. The whole card opens the profile, apart from
 * the links in it. */
export function MemberCard({ member, isYou }: { member: CommunityMember; isYou: boolean }) {
  const field = member.discipline && fieldLabel(member.discipline);
  const about = [field, member.experienceLevel].filter(Boolean).join(", ");
  const groups = [
    ...(member.teams ?? []).map((team) => team.name),
    ...rolesOf(member).filter((role) => role !== "Member"),
  ].join(", ");
  const links = linksOf(member);
  const tag = isYou ? "You" : daysSince(member.joinedAt) < NEW_FOR_DAYS ? "New" : null;

  return (
    <article className="group relative flex h-full items-center gap-4 border border-zinc-200 bg-white p-4 font-mono text-sm transition-colors focus-within:border-zinc-950 hover:border-zinc-950 sm:gap-5">
      {/* biome-ignore lint/performance/noImgElement: user-provided image */}
      <img
        src={getAvatarUrl(member.profilePictureUrl, member.fullName)}
        alt=""
        loading="lazy"
        className="h-20 w-20 shrink-0 self-start bg-grey-100 object-cover sm:h-28 sm:w-28"
      />
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex items-center gap-2">
          <h3 className="truncate font-sans text-[17px] font-bold tracking-tight text-zinc-950 group-hover:underline group-hover:underline-offset-4">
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
        <p className="truncate text-zinc-500">
          {member.currentRole?.trim() || `@${member.username}`}
        </p>
        {about && <p className="truncate text-zinc-950">{about}</p>}
        {(groups || member.location) && (
          <p className="flex gap-3 text-zinc-500">
            {groups && <span className="truncate">{groups}</span>}
            {member.location && (
              <span className="flex max-w-[60%] shrink-0 items-center gap-1">
                <MapPin aria-hidden className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{member.location}</span>
              </span>
            )}
          </p>
        )}
        {(member.skills.length > 0 || links.length > 0) && (
          <div className="flex items-center justify-between gap-3 pt-1.5">
            {/* One line of skills: the ones that don't fit wrap out of sight. */}
            <ul
              aria-label="Skills"
              className="flex h-6 min-w-0 flex-wrap gap-1.5 overflow-hidden text-xs"
            >
              {member.skills.slice(0, SKILLS_SHOWN).map((skill) => (
                <li key={skill} className="max-w-32 truncate bg-grey-200 px-2 py-1 text-zinc-800">
                  {skill}
                </li>
              ))}
            </ul>
            <span className="relative -my-2 -mr-2 flex shrink-0">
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
        )}
      </div>
    </article>
  );
}
