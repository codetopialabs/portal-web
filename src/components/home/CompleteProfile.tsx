import Link from "next/link";
import { SquareBar } from "@/components/insights/squares";
import type { StrengthItem } from "@/types/dashboard";
import { Card } from "./Card";

const MOST_SHOWN = 3;

export function CompleteProfile({
  missing,
  percent,
}: {
  missing: StrengthItem[];
  percent: number;
}) {
  const biggestFirst = [...missing].sort((a, b) => b.weight - a.weight).slice(0, MOST_SHOWN);
  return (
    <Card id="home-complete-profile" title="Complete your profile">
      <p className="mt-4 font-sans text-[40px] font-bold leading-none">{percent}%</p>
      <div className="mt-4">
        <SquareBar share={percent / 100} detail={`Your profile is ${percent}% complete`} />
      </div>
      <ul className="mt-5 divide-y divide-zinc-200 border-t border-zinc-200">
        {biggestFirst.map((item) => (
          <li key={item.key}>
            <Link href={item.href} className="group block py-3 font-mono">
              <b className="block text-sm font-semibold text-zinc-950 group-hover:underline group-hover:underline-offset-4">
                {item.label}
              </b>
              <span className="text-sm text-zinc-500">{item.hint}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
