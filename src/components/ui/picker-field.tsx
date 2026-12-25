"use client";

import { X } from "lucide-react";
import type * as React from "react";
import { PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const SIZES = { sm: "h-9 text-xs", default: "h-10 text-sm", lg: "h-11 text-sm" };

export type PickerSize = keyof typeof SIZES;

interface PickerFieldProps extends Omit<React.ComponentProps<"button">, "size"> {
  /** Shown at the right end. */
  icon: React.ReactNode;
  /** Whether something is chosen, or this is only the hint. */
  isFilled: boolean;
  invalid?: boolean;
  size?: PickerSize;
  /** Given when the value can be emptied. */
  onClear?: () => void;
  ref?: React.RefObject<HTMLButtonElement | null>;
}

/** The closed box that opens a picker. Goes inside a <Popover>. */
export function PickerField({
  icon,
  isFilled,
  invalid,
  size = "default",
  onClear,
  ref,
  className,
  children,
  disabled,
  ...props
}: PickerFieldProps) {
  const canClear = !!onClear && isFilled && !disabled;
  return (
    <div className={cn("relative w-full min-w-0", className)}>
      <PopoverTrigger asChild>
        <button
          ref={ref}
          type="button"
          disabled={disabled}
          aria-invalid={invalid || undefined}
          className={cn(
            "flex w-full items-center gap-2 rounded-none border border-grey-300 bg-white pl-3 text-left font-mono outline-none transition-colors",
            "hover:border-zinc-950 focus-visible:border-zinc-950 data-[state=open]:border-zinc-950",
            "disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-red-500",
            isFilled ? "text-zinc-950" : "text-zinc-500",
            canClear ? "pr-16" : "pr-9",
            SIZES[size]
          )}
          {...props}
        >
          {children}
          <span
            aria-hidden
            className="absolute right-3 text-zinc-500 [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0"
          >
            {icon}
          </span>
        </button>
      </PopoverTrigger>
      {canClear && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear"
          className="absolute inset-y-0 right-8 flex w-8 items-center justify-center text-zinc-500 transition-colors hover:text-zinc-950"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
