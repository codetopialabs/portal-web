import Link from "next/link";
import { Card } from "@/components/home/Card";
import { ago } from "@/components/insights/format";
import { getAvatarUrl } from "@/lib/utils";
import type { CommunityMember } from "@/services/user.service";
import { newestFirst } from "./member-directory-utils";

const SHOWN = 4;

/** The newest members, so others can say hello. */
export function JustJoined({ members }: { members: CommunityMember[] }) {
  return (
    <Card title="Just joined">
      <ul className="mt-4 divide-y divide-zinc-200 border-t border-zinc-200">
        {newestFirst(members)
          .slice(0, SHOWN)
          .map((member) => (
            <li key={member.id}>
              <Link
                href={`/@${member.username}`}
                className="group flex items-center gap-3 py-3 font-mono"
              >
                {/* biome-ignore lint/performance/noImgElement: user-provided image */}
                <img
                  src={getAvatarUrl(member.profilePictureUrl, member.fullName)}
                  alt=""
                  className="h-10 w-10 shrink-0 bg-grey-200 object-cover"
                />
                <span className="min-w-0">
                  <b className="block truncate text-[15px] font-semibold text-zinc-950 group-hover:underline group-hover:underline-offset-4">
                    {member.fullName}
                  </b>
                  <span className="text-sm text-zinc-500">{ago(member.joinedAt)}</span>
                </span>
              </Link>
            </li>
          ))}
      </ul>
    </Card>
  );
}
