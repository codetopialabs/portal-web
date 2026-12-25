import type { CSSProperties } from "react";

const SQUARES = 36;
const LOOKS = ["bg-white", "bg-zinc-300", "bg-zinc-500", "border border-white"];

// Spread evenly around, with sizes and distances that look random but are the
// same every time.
const squares = Array.from({ length: SQUARES }, (_, index) => {
  const angle = (index / SQUARES) * Math.PI * 2 + ((index * 7) % 5) * 0.05;
  const distance = 0.55 + ((index * 37) % 45) / 100;
  return {
    index,
    look: LOOKS[index % LOOKS.length],
    style: {
      "--x": Math.cos(angle) * distance,
      "--y": Math.sin(angle) * distance,
      "--turn": `${((index * 53) % 360) - 180}deg`,
      width: 6 + ((index * 5) % 9),
      height: 6 + ((index * 5) % 9),
    } as CSSProperties,
  };
});

/** Little squares flying out from the middle, `after` seconds in. */
export function SquareBurst({ after, reach }: { after: number; reach: string }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-1/2"
      style={{ "--reach": reach } as CSSProperties}
    >
      {squares.map(({ index, look, style }) => (
        <span
          key={index}
          className={`celebrate-square absolute ${look}`}
          style={{ ...style, animationDelay: `${after + (index % 6) * 0.015}s` }}
        />
      ))}
    </span>
  );
}
