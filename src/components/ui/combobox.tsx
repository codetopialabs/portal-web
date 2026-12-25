"use client";

import { Check, ChevronDown, Loader2 } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { PickerField, type PickerSize } from "@/components/ui/picker-field";
import { Popover, PopoverContent } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface ComboboxOption<T extends string = string> {
  value: T;
  label: string;
  /** A second line under the label. It can be searched too. */
  description?: string;
  /** A small square picture in front of the label. */
  image?: string;
  /** Options with the same group are listed together under its name. */
  group?: string;
  disabled?: boolean;
}

interface ComboboxProps<T extends string> {
  id?: string;
  /** Needed when no <Label htmlFor> points at `id`. */
  "aria-label"?: string;
  value?: T | "";
  onValueChange: (value: T) => void;
  options: readonly ComboboxOption<T>[];
  placeholder?: string;
  searchPlaceholder?: string;
  /** Said when there is nothing to choose from at all. */
  emptyText?: string;
  /** Adds a button that sets the value back to "". */
  clearable?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  loading?: boolean;
  size?: PickerSize;
  /** For the width and margins. */
  className?: string;
  /** Hands what is typed to the caller, who then passes matching `options`. */
  onSearch?: (text: string) => void;
  /** The chosen option, when it may not be in `options`. */
  selected?: ComboboxOption<T> | null;
  /** Stays open after a choice, to pick several in a row. */
  keepOpen?: boolean;
  /** Lets people use what they typed when it is not in the list. */
  creatable?: boolean;
}

/** Shorter lists than this fit on screen, so the search box waits until you type. */
const SEARCH_FROM = 5;

/** Lower case and without accents, so "cote" finds "Côte d'Ivoire". */
const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

const wordsOf = (text: string) => fold(text).split(/\s+/).filter(Boolean);

/** Options that have every typed word, best matches first. */
function findMatches<T extends string>(options: readonly ComboboxOption<T>[], search: string) {
  const words = wordsOf(search);
  if (words.length === 0) return [...options];
  const rank = (option: ComboboxOption<T>) => {
    const label = fold(option.label);
    if (label.startsWith(words.join(" "))) return 0;
    if (label.split(/[^\p{L}\p{N}]+/u).some((word) => word.startsWith(words[0]))) return 1;
    return 2;
  };
  return options
    .filter((option) => {
      const text = fold(`${option.label} ${option.description ?? ""} ${option.group ?? ""}`);
      return words.every((word) => text.includes(word));
    })
    .sort((a, b) => rank(a) - rank(b));
}

/** The label with the typed letters in bold. */
function Highlighted({ text, search }: { text: string; search: string }) {
  const words = wordsOf(search);
  const folded = fold(text);
  if (words.length === 0 || folded.length !== text.length) return text;
  const pattern = words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const parts: React.ReactNode[] = [];
  let end = 0;
  for (const match of folded.matchAll(new RegExp(pattern, "g"))) {
    parts.push(text.slice(end, match.index));
    end = match.index + match[0].length;
    parts.push(
      <mark key={match.index} className="bg-transparent font-bold text-zinc-950 underline">
        {text.slice(match.index, end)}
      </mark>
    );
  }
  return [...parts, text.slice(end)];
}

const keyOf = (value: string) => `option-${value}`;

/**
 * The one dropdown for the whole portal. Type to search, move with the arrow
 * keys, press Enter to choose and Escape to close.
 */
export function Combobox<T extends string>({
  id,
  "aria-label": ariaLabel,
  value,
  onValueChange,
  options,
  placeholder = "Select",
  searchPlaceholder = "Type to search",
  emptyText = "Nothing to choose from yet.",
  clearable,
  disabled,
  invalid,
  loading,
  size,
  className,
  onSearch,
  selected: selectedOption,
  keepOpen,
  creatable,
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const selected =
    selectedOption ??
    options.find((option) => option.value === value) ??
    (creatable && value ? { value, label: value, image: undefined } : undefined);

  const changeSearch = (text: string) => {
    setSearch(text);
    onSearch?.(text);
  };

  const changeOpen = (next: boolean) => {
    if (!next) changeSearch("");
    setOpen(next);
  };

  const clear = () => {
    onValueChange("" as T);
    triggerRef.current?.focus();
  };

  // Typing on the closed picker opens it and starts the search.
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
    } else if (event.key.length === 1 && event.key !== " ") {
      event.preventDefault();
      changeSearch(open ? search + event.key : event.key);
      setOpen(true);
    } else if (clearable && selected && (event.key === "Backspace" || event.key === "Delete")) {
      event.preventDefault();
      clear();
    }
  };

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      <PickerField
        ref={triggerRef}
        id={id}
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        size={size}
        className={className}
        isFilled={!!selected}
        invalid={invalid}
        disabled={disabled}
        onClear={clearable ? clear : undefined}
        onKeyDown={handleKeyDown}
        icon={<ChevronDown className={cn("transition-transform", open && "rotate-180")} />}
      >
        {selected?.image && <Picture src={selected.image} />}
        <span className="truncate">{selected?.label ?? placeholder}</span>
      </PickerField>
      <OptionList
        label={ariaLabel ?? placeholder}
        chosen={selected?.value}
        options={options}
        search={search}
        onSearchChange={changeSearch}
        searchPlaceholder={searchPlaceholder}
        emptyText={emptyText}
        loading={loading}
        isRemote={!!onSearch}
        creatable={creatable}
        onChoose={(next) => {
          onValueChange(next);
          if (keepOpen) changeSearch("");
          else changeOpen(false);
        }}
      />
    </Popover>
  );
}

interface OptionListProps<T extends string> {
  label: string;
  chosen?: T;
  options: readonly ComboboxOption<T>[];
  search: string;
  onSearchChange: (text: string) => void;
  searchPlaceholder: string;
  emptyText: string;
  loading?: boolean;
  isRemote: boolean;
  creatable?: boolean;
  onChoose: (value: T) => void;
}

function OptionList<T extends string>(props: OptionListProps<T>) {
  const { options, search, isRemote } = props;
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const hasSearch = isRemote || options.length >= SEARCH_FROM || search !== "";

  return (
    <PopoverContent
      align="start"
      collisionPadding={12}
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        // On a phone the keyboard would cover the list, so it waits for a tap.
        if (window.matchMedia("(pointer: coarse)").matches) {
          listRef.current?.focus();
          return;
        }
        const input = inputRef.current;
        input?.focus();
        input?.setSelectionRange(input.value.length, input.value.length);
      }}
      // Inside a dialog, the dialog would otherwise stop the list from scrolling.
      onWheel={(event) => event.stopPropagation()}
      onTouchMove={(event) => event.stopPropagation()}
      className={cn(
        "max-w-[calc(100vw-1.5rem)] gap-0 rounded-none border border-zinc-950 bg-white p-0 font-mono ring-0",
        hasSearch
          ? "w-(--radix-popover-trigger-width) min-w-60"
          : "w-max min-w-(--radix-popover-trigger-width)"
      )}
    >
      <OptionListBody {...props} hasSearch={hasSearch} inputRef={inputRef} listRef={listRef} />
    </PopoverContent>
  );
}

function OptionListBody<T extends string>({
  label,
  chosen,
  options,
  search,
  onSearchChange,
  searchPlaceholder,
  emptyText,
  loading,
  isRemote,
  creatable,
  onChoose,
  hasSearch,
  inputRef,
  listRef,
}: OptionListProps<T> & {
  hasSearch: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  listRef: React.RefObject<HTMLDivElement | null>;
}) {
  const statusId = useId();
  const matches = useMemo(() => {
    if (isRemote) return [...options];
    const found = findMatches(options, search);
    const typed = search.trim() as T;
    const isNew = creatable && typed && !options.some((one) => fold(one.label) === fold(typed));
    return isNew ? [...found, { value: typed, label: typed, description: "Use this" }] : found;
  }, [isRemote, creatable, options, search]);
  const groups = useMemo(() => {
    const byName = new Map<string, ComboboxOption<T>[]>();
    for (const option of matches) {
      const name = option.group ?? "";
      byName.set(name, [...(byName.get(name) ?? []), option]);
    }
    return [...byName];
  }, [matches]);

  // Starts on the chosen option. While searching, it stays on the best match.
  const first = groups[0]?.[1].find((option) => !option.disabled)?.value;
  const start = search || chosen === undefined ? first : chosen;
  const [active, setActive] = useState(start === undefined ? "" : keyOf(start));
  useEffect(() => {
    setActive(start === undefined ? "" : keyOf(start));
  }, [start]);

  const status = loading
    ? "Loading"
    : matches.length > 0
      ? ""
      : search
        ? `Nothing matches "${search}".`
        : emptyText;

  return (
    <Command
      ref={listRef}
      label={label}
      shouldFilter={false}
      value={active}
      onValueChange={setActive}
      className="bg-white outline-none"
    >
      <div className={cn(!hasSearch && "sr-only")}>
        <CommandInput
          ref={inputRef}
          value={search}
          onValueChange={onSearchChange}
          placeholder={searchPlaceholder}
          aria-describedby={statusId}
          // Phones zoom in on text boxes with letters smaller than 16px.
          className="text-base text-zinc-950 placeholder:text-zinc-500 sm:text-sm"
        />
      </div>
      <CommandList className="max-h-[min(16.5rem,calc(var(--radix-popover-content-available-height)-3.5rem))] overscroll-contain">
        {groups.map(([name, members]) => (
          <CommandGroup
            key={name}
            heading={name || undefined}
            className="p-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:text-zinc-500"
          >
            {members.map((option) => (
              <CommandItem
                key={option.value}
                value={keyOf(option.value)}
                disabled={option.disabled}
                onSelect={() => onChoose(option.value)}
                className="min-h-10 cursor-pointer gap-3 rounded-none px-2 py-2 text-sm text-zinc-800 data-[selected=true]:bg-grey-200 data-[selected=true]:text-zinc-950"
              >
                {option.image && <Picture src={option.image} />}
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block break-words",
                      option.value === chosen && "font-medium text-zinc-950"
                    )}
                  >
                    <Highlighted text={option.label} search={search} />
                  </span>
                  {option.description && (
                    <span className="block truncate text-xs text-zinc-500">
                      <Highlighted text={option.description} search={search} />
                    </span>
                  )}
                </span>
                {option.value === chosen && (
                  <Check aria-label="Chosen" className="h-4 w-4 shrink-0 text-zinc-950" />
                )}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
      <p
        id={statusId}
        role="status"
        className={cn(
          "flex items-center gap-2 px-3 text-xs text-zinc-500",
          status ? "py-4" : "sr-only"
        )}
      >
        {loading && <Loader2 aria-hidden className="h-3.5 w-3.5 animate-spin" />}
        {status || (search && `${matches.length} found`)}
      </p>
    </Command>
  );
}

function Picture({ src }: { src: string }) {
  return (
    // biome-ignore lint/performance/noImgElement: pictures come from many addresses
    <img src={src} alt="" className="h-6 w-6 shrink-0 border border-grey-200 object-cover" />
  );
}
