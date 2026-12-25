import Link from "next/link";
import { ago, plural } from "@/components/insights/format";
import { getAvatarUrl } from "@/lib/utils";
import type { NewsItem } from "@/types/home.types";
import { Card } from "./Card";

function whatHappened({ kind, subject, count, peopleCount }: NewsItem): string {
  switch (kind) {
    case "joined":
      return "joined the community";
    case "badge":
      return `earned the ${subject} badge`;
    case "contribution":
      return count === 1
        ? `had work approved in ${subject}`
        : `had ${plural(count, "piece")} of work approved in ${subject}`;
    case "recognition":
      return `${peopleCount === 1 ? "was" : "were"} added to the Wall of Impact for ${subject}`;
  }
}

/** "Ama Addo", "Ama Addo and Yaw Boateng", or "Ama Addo and 4 others". */
function Who({ people, peopleCount }: NewsItem) {
  const name = ({ username, fullName }: NewsItem["people"][number]) => (
    <Link
      href={`/@${username}`}
      className="font-semibold text-zinc-950 hover:underline hover:underline-offset-4"
    >
      {fullName}
    </Link>
  );
  return (
    <>
      {name(people[0])}
      {peopleCount === 2 && <> and {name(people[1])}</>}
      {peopleCount > 2 && ` and ${peopleCount - 1} others`}
    </>
  );
}

export function CommunityNews({ news }: { news: NewsItem[] }) {
  return (
    <Card
      id="home-community"
      title="In the community"
      link={{ label: "See members", href: "/community" }}
      wide
    >
      <ul className="mt-4 divide-y divide-zinc-200 border-t border-zinc-200">
        {news.map((item) => (
          <li
            key={`${item.kind}-${item.subject}-${item.at}`}
            className="flex items-center gap-4 py-3.5 font-mono"
          >
            <span className="flex w-16 shrink-0" aria-hidden>
              {item.people.map((person) => (
                // biome-ignore lint/performance/noImgElement: user-provided image
                <img
                  key={person.username}
                  src={getAvatarUrl(person.profilePictureUrl, person.fullName)}
                  alt=""
                  className="-mr-3 h-8 w-8 border-2 border-white bg-white object-cover"
                />
              ))}
            </span>
            <p className="min-w-0 flex-1 text-[15px] leading-snug text-zinc-700">
              <Who {...item} /> {whatHappened(item)}
              <span className="block text-sm text-zinc-500 sm:hidden">{ago(item.at)}</span>
            </p>
            <span className="hidden shrink-0 text-sm text-zinc-500 sm:block">{ago(item.at)}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
