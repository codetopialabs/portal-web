import { cn } from "@/lib/utils";

// Each drawing moves a little, in its own way: the walker steps, the plant
// sways, the reader breathes. The movements are in globals.css.
const ILLUSTRATIONS = {
  "wrong-way": "aspect-[743/719] illustration-step",
  growing: "aspect-[810/759] illustration-sway",
  "empty-box": "aspect-[834/651] illustration-peek",
  waiting: "aspect-[888/704] illustration-breathe",
  oops: "aspect-[968/768] illustration-wobble",
} as const;

export type IllustrationName = keyof typeof ILLUSTRATIONS;

export function Illustration({ name, className }: { name: IllustrationName; className?: string }) {
  return (
    // biome-ignore lint/performance/noImgElement: a local SVG has nothing to optimise
    <img
      src={`/illustrations/${name}.svg`}
      alt=""
      className={cn("illustration", ILLUSTRATIONS[name], className)}
    />
  );
}
