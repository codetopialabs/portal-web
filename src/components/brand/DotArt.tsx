import { cn } from "@/lib/utils";

/** Pictures drawn on the same dot grid as the sign-in pages. Each # is a dot. */
const ART = {
  lock: [
    ".....######.....",
    "....########....",
    "...###....###...",
    "...##......##...",
    "...##......##...",
    "...##......##...",
    ".##############.",
    ".##############.",
    ".######..######.",
    ".######..######.",
    ".######..######.",
    ".##############.",
    ".##############.",
  ],
  upload: [
    ".......##.......",
    "......####......",
    ".....######.....",
    "....###..###....",
    ".......##.......",
    ".......##.......",
    ".......##.......",
    ".......##.......",
    ".##..........##.",
    ".##..........##.",
    ".##..........##.",
    ".##############.",
    ".##############.",
  ],
  medal: [
    ".....######.....",
    "...###....###...",
    "..##........##..",
    "..##...##...##..",
    "..##..####..##..",
    "..##..####..##..",
    "..##...##...##..",
    "..##........##..",
    "...###....###...",
    ".....######.....",
    "....###..###....",
    "...###....###...",
    "...##......##...",
  ],
  apps: [
    ".######..######.",
    ".######..######.",
    ".######..######.",
    ".######..######.",
    ".######..######.",
    ".######..######.",
    "................",
    ".######..#.##.#.",
    ".######.........",
    ".######..#....#.",
    ".######..#....#.",
    ".######.........",
    ".######..#.##.#.",
  ],
  steps: [
    ".............##.",
    ".............##.",
    ".............##.",
    ".........##..##.",
    ".........##..##.",
    ".........##..##.",
    ".....##..##..##.",
    ".....##..##..##.",
    ".....##..##..##.",
    ".##..##..##..##.",
    ".##..##..##..##.",
    ".##..##..##..##.",
    ".##..##..##..##.",
  ],
  clock: [
    ".....######.....",
    "...###....###...",
    "..##........##..",
    ".##....##....##.",
    ".##....##....##.",
    ".##....##....##.",
    ".##....#####.##.",
    ".##....#####.##.",
    ".##..........##.",
    ".##..........##.",
    "..##........##..",
    "...###....###...",
    ".....######.....",
  ],
  mail: [
    "................",
    "################",
    "################",
    "###..........###",
    "####........####",
    "##.##......##.##",
    "##..##....##..##",
    "##...##..##...##",
    "##....####....##",
    "##.....##.....##",
    "##............##",
    "################",
    "################",
  ],
  search: [
    "...######.......",
    "..##....##......",
    ".##......##.....",
    ".##......##.....",
    ".##......##.....",
    ".##......##.....",
    "..##....##......",
    "...########.....",
    ".........###....",
    "..........###...",
    "...........###..",
    "............###.",
    ".............##.",
  ],
} as const;

export type DotArtName = keyof typeof ART;

const STEP = 12;
const DOT = 7;

export function DotArt({ name, className }: { name: DotArtName; className?: string }) {
  const art: readonly string[] = ART[name];
  // Drop the empty columns on the left, so the drawing starts where the text does.
  const left = Math.min(...art.map((row) => row.indexOf("#")).filter((x) => x >= 0));
  const rows = art.map((row) => row.slice(left));
  return (
    <svg
      aria-hidden="true"
      width={rows[0].length * STEP}
      height={rows.length * STEP}
      className={cn("fill-current", className)}
    >
      {rows.flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === "#" ? (
            <rect
              // biome-ignore lint/suspicious/noArrayIndexKey: a dot is its place on the grid
              key={`${x}-${y}`}
              x={x * STEP + (STEP - DOT) / 2}
              y={y * STEP + (STEP - DOT) / 2}
              width={DOT}
              height={DOT}
            />
          ) : null
        )
      )}
    </svg>
  );
}

/** The faint grid behind a drawing. It fades out on the left, under the text. */
export function DotGrid({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full [mask-image:linear-gradient(to_right,transparent,black)]",
        className
      )}
    >
      <defs>
        <pattern id="dot-grid" width={STEP} height={STEP} patternUnits="userSpaceOnUse">
          <rect x={5} y={5} width={2} height={2} className="fill-current" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#dot-grid)" />
    </svg>
  );
}
