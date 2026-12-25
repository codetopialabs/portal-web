"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

// Greys, then each hue from dark to light.
const COLORS = [
  ["#09090b", "#3f3f46", "#71717a", "#a1a1aa", "#d4d4d8", "#ffffff"],
  ["#7f1d1d", "#dc2626", "#f87171", "#7c2d12", "#ea580c", "#fb923c"],
  ["#713f12", "#ca8a04", "#f5c518", "#14532d", "#16a34a", "#4ade80"],
  ["#134e4a", "#0d9488", "#2dd4bf", "#0c4a6e", "#0284c7", "#38bdf8"],
  ["#1e3a8a", "#2563eb", "#60a5fa", "#581c87", "#9333ea", "#c084fc"],
  ["#831843", "#db2777", "#f472b6", "#451a03", "#92400e", "#d6a36a"],
].flat();

const HEX = /^#[0-9a-f]{6}$/i;

/** Written like "#f5c518". Pick a swatch, or type the code of any other colour. */
export function ColorPicker({
  value,
  onChange,
  className,
  "aria-label": ariaLabel = "Pick a colour",
}: {
  value: string;
  onChange: (color: string) => void;
  className?: string;
  "aria-label"?: string;
}) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState(value);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setCode(value);
        setOpen(next);
      }}
    >
      <PopoverTrigger
        aria-label={`${ariaLabel}: ${value}`}
        className={cn(
          "h-10 w-10 shrink-0 border border-grey-300 bg-white p-1 transition-colors hover:border-zinc-950 data-[state=open]:border-zinc-950",
          className
        )}
      >
        <span
          className="block h-full w-full border border-black/10"
          style={{ backgroundColor: value }}
        />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        collisionPadding={12}
        aria-label={ariaLabel}
        className="w-64 gap-3 rounded-none border border-zinc-950 bg-white p-3 font-mono ring-0"
      >
        <div className="grid grid-cols-6 gap-1.5">
          {COLORS.map((color) => {
            const isChosen = color === value.toLowerCase();
            return (
              <button
                key={color}
                type="button"
                aria-label={color}
                aria-pressed={isChosen}
                onClick={() => {
                  onChange(color);
                  setOpen(false);
                }}
                style={{ backgroundColor: color }}
                className="flex aspect-square items-center justify-center border border-black/10 outline-offset-1 hover:outline hover:outline-zinc-950 focus-visible:outline focus-visible:outline-zinc-950"
              >
                {isChosen && <Check className="h-4 w-4 text-white mix-blend-difference" />}
              </button>
            );
          })}
        </div>
        <Input
          aria-label="Colour code"
          value={code}
          onChange={(event) => {
            const next = event.target.value.trim();
            setCode(next);
            if (HEX.test(next)) onChange(next.toLowerCase());
          }}
          placeholder="#f5c518"
          className="h-10 rounded-none border-grey-300 font-mono text-sm"
        />
      </PopoverContent>
    </Popover>
  );
}
