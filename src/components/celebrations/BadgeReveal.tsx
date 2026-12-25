import { Award } from "lucide-react";
import { LeftBracket, RightBracket } from "@/components/brand/Brackets";
import { SquareBurst } from "./SquareBurst";

/** The logo's brackets are shut, spring open, and the badge flips in between. */
export function BadgeReveal({ artwork }: { artwork: string }) {
  return (
    <div className="relative flex items-center gap-4 [--shut:5rem] sm:gap-10 sm:[--shut:9.5rem]">
      <span className="celebrate-bracket [--from:var(--shut)]">
        <LeftBracket className="h-40 text-zinc-600 sm:h-64" />
      </span>
      <div className="relative h-32 w-32 shrink-0 [perspective:900px] sm:h-52 sm:w-52">
        <SquareBurst after={0.95} reach="min(24rem, 46vw)" />
        {/* Badge art is mostly black line drawings, so it sits on white. */}
        <div className="celebrate-flip relative flex h-full w-full items-center justify-center bg-white">
          {artwork ? (
            // biome-ignore lint/performance/noImgElement: loaded ahead of time by its exact address
            <img src={artwork} alt="" className="h-full w-full object-contain p-4" />
          ) : (
            <Award className="h-1/2 w-1/2 text-zinc-950" strokeWidth={1.25} />
          )}
        </div>
      </div>
      <span className="celebrate-bracket [--from:calc(var(--shut)*-1)]">
        <RightBracket className="h-40 text-zinc-600 sm:h-64" />
      </span>
    </div>
  );
}
