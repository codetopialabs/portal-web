import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getAvatarUrl, getCoverUrl } from "@/lib/utils";
import type { UserProfile } from "@/types/user";

const MOST_SKILLS = 5;

export function ProfileCard({ profile }: { profile: UserProfile }) {
  const roles = (profile.roles ?? []).filter((role) => role.trim());
  const skills = profile.skills ?? [];
  const more = skills.length - MOST_SKILLS;

  return (
    <section id="home-profile" className="border border-zinc-200 bg-white">
      {/* biome-ignore lint/performance/noImgElement: user-provided image */}
      <img
        src={getCoverUrl(profile.coverImageUrl, profile.fullName)}
        alt=""
        className="h-28 w-full bg-black object-cover sm:h-40"
      />
      <div className="flex flex-col gap-5 px-5 pb-6 sm:px-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          {/* biome-ignore lint/performance/noImgElement: user-provided image */}
          <img
            src={getAvatarUrl(profile.profilePictureUrl, profile.fullName)}
            alt=""
            className="relative -mt-12 h-24 w-24 border-4 border-white bg-white object-cover sm:-mt-14 sm:h-28 sm:w-28"
          />
          <h1 className="mt-3 font-sans text-[28px] font-bold leading-tight tracking-tight text-zinc-950 sm:text-[34px]">
            {profile.fullName}
          </h1>
          <p className="mt-1 font-mono text-sm text-zinc-500">
            {roles.length > 0 ? roles.join(", ") : "Member"}
          </p>
          {profile.bio && (
            <p className="mt-3 line-clamp-2 max-w-2xl font-mono text-[15px] leading-relaxed text-zinc-700">
              {profile.bio}
            </p>
          )}
          {skills.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2 font-mono text-sm text-zinc-950">
              {skills.slice(0, MOST_SKILLS).map((skill) => (
                <li key={skill} className="border border-grey-300 px-2.5 py-1">
                  {skill}
                </li>
              ))}
              {more > 0 && <li className="px-1 py-1 text-zinc-500">and {more} more</li>}
            </ul>
          )}
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Button asChild className="h-11 px-5 font-mono">
            <Link href={`/@${profile.username}`}>View my profile</Link>
          </Button>
          <Button asChild variant="outline" className="h-11 px-5 font-mono">
            <Link href="/settings/profile">Edit profile</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
