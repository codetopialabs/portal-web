"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type React from "react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface Tab {
  key: string;
  label: string;
  content: React.ReactNode;
}

/** Splits a page into parts. The chosen one is in the address, so it can be shared. */
export function Tabs({
  label,
  tabs,
  param = "tab",
}: {
  label: string;
  tabs: Tab[];
  /** The name the chosen tab has in the address. */
  param?: string;
}) {
  const pathname = usePathname();
  const params = useSearchParams();
  const wanted = params.get(param);
  const shown = tabs.find((tab) => tab.key === wanted) ?? tabs[0];
  const chosen = useRef<HTMLAnchorElement>(null);

  // Keeps the rest of the address, such as the period on a History page.
  const addressOf = (tab: Tab) => {
    const next = new URLSearchParams(params);
    if (tab === tabs[0]) next.delete(param);
    else next.set(param, tab.key);
    return next.size > 0 ? `${pathname}?${next}` : pathname;
  };

  // On a phone the chosen tab can sit outside the row, so slide it into view.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the tab changes
  useEffect(() => {
    const link = chosen.current;
    const row = link?.parentElement;
    if (link && row) row.scrollLeft = link.offsetLeft - (row.clientWidth - link.offsetWidth) / 2;
  }, [shown.key]);

  return (
    <div>
      <nav
        aria-label={label}
        className="relative flex gap-7 overflow-x-auto border-b border-zinc-200 [scrollbar-width:none]"
      >
        {tabs.map((tab) => {
          const isShown = tab === shown;
          return (
            <Link
              key={tab.key}
              ref={isShown ? chosen : undefined}
              href={addressOf(tab)}
              replace
              scroll={false}
              aria-current={isShown ? "page" : undefined}
              className={cn(
                "shrink-0 border-b-2 py-3 font-mono text-[15px] font-medium transition-colors",
                isShown
                  ? "border-black text-zinc-950"
                  : "border-transparent text-zinc-500 hover:text-zinc-950"
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-[52px] pt-10">{shown.content}</div>
    </div>
  );
}
