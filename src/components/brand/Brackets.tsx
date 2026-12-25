import { cn } from "@/lib/utils";

// The two ends of the Codetopia logo. Every path runs left to right, so the
// light crosses the left bracket first and then the right one.
const TOP_ARM = "M12 418 H75 C150 418 217 360 217 285 V215 C217 150 265 100 330 87";
const BOTTOM_ARM = "M12 418 H75 C150 418 217 476 217 551 V621 C217 686 265 736 330 749";
const SLASH = "M30 586 L180 277";
const TOP_EDGE = "M97 66 L441 410";
const BOTTOM_EDGE = "M86 823 L441 410";
const ANGLE = "M97 66 L441 410 L86 823";

export const LEFT_BRACKET_PATHS = [TOP_ARM, BOTTOM_ARM];
export const LEFT_BRACKET_SIZE = { width: 460, height: 836 };
export const RIGHT_BRACKET_PATHS = [SLASH, ANGLE];
export const RIGHT_BRACKET_SIZE = { width: 480, height: 890 };

/** Light running along a line. The wide, faint copy is its glow: a blur filter
 * would have to be redrawn on every frame. */
function Beam({ d, late = false }: { d: string; late?: boolean }) {
  const className = cn("bracket-beam stroke-white", late && "bracket-beam-late");
  return (
    <>
      <path d={d} pathLength={1} strokeWidth={20} strokeOpacity={0.18} className={className} />
      <path d={d} pathLength={1} strokeWidth={6} className={className} />
    </>
  );
}

/** Colour the bracket with a text colour, and size it with a height. */
export function LeftBracket({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 460 836"
      strokeWidth={36}
      className={cn("pointer-events-none w-auto fill-none stroke-current", className)}
    >
      <path d={TOP_ARM} />
      <path d={BOTTOM_ARM} />
      <circle cx={387} cy={77} r={58} className="fill-current stroke-none" />
      <circle cx={387} cy={759} r={58} className="fill-current stroke-none" />
      <Beam d={TOP_ARM} />
      <Beam d={BOTTOM_ARM} />
    </svg>
  );
}

export function RightBracket({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 480 890"
      strokeWidth={36}
      className={cn("pointer-events-none w-auto fill-none stroke-current", className)}
    >
      <path d={SLASH} />
      <path d={ANGLE} />
      <Beam d={SLASH} late />
      <Beam d={TOP_EDGE} late />
      <Beam d={BOTTOM_EDGE} late />
    </svg>
  );
}
