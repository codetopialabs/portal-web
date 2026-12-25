import { formatDay, plural } from "@/components/insights/format";
import type { Streak } from "@/types/home.types";
import { Card } from "./Card";

const DAYS_PER_FREEZE = 30;
const MOST_FREEZES = 3;

function freezeNote({ current, freezes }: Streak): string {
  if (freezes > 0) {
    return `You have ${plural(freezes, "freeze")} saved. Each one covers a day you miss.`;
  }
  const left = DAYS_PER_FREEZE - (current % DAYS_PER_FREEZE);
  return `${plural(left, "more day")} to earn a freeze, which covers a day you miss.`;
}

export function StreakCard({ streak }: { streak: Streak }) {
  const { current, longest, freezes, frozen } = streak;
  const lastFrozen = frozen[frozen.length - 1];
  return (
    <Card id="home-streak" title="Your streak" dark>
      <p className="mt-4 flex items-baseline gap-3">
        <span className="font-sans text-[64px] font-bold leading-none">{current}</span>
        <span className="font-mono text-[15px] text-zinc-300">
          {current === 1 ? "day" : "days in a row"}
        </span>
      </p>
      <p
        role="img"
        aria-label={`${freezes} of ${MOST_FREEZES} freezes saved`}
        className="mt-5 flex gap-1.5"
      >
        {Array.from({ length: MOST_FREEZES }, (_, index) => (
          <i
            // biome-ignore lint/suspicious/noArrayIndexKey: identical squares that never move
            key={index}
            className={
              index < freezes ? "h-3 w-3 bg-white" : "h-3 w-3 border-[1.5px] border-zinc-500"
            }
          />
        ))}
      </p>
      <p className="mt-2 font-mono text-sm text-zinc-300">{freezeNote(streak)}</p>
      {current > 0 && lastFrozen && (
        <p className="mt-2 font-mono text-sm text-zinc-300">
          A freeze covered {formatDay(lastFrozen)}.
        </p>
      )}
      <p className="mt-auto pt-5 font-mono text-sm text-zinc-400">
        {longest > current ? `Your longest is ${plural(longest, "day")}.` : "This is your longest."}
      </p>
    </Card>
  );
}
