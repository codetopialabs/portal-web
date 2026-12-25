"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";

export function CelebrationScreen({
  intro,
  title,
  note,
  detail,
  link,
  left,
  textAfter,
  onClose,
  children,
}: {
  intro: string;
  title: string;
  note: string;
  detail?: string;
  link: { href: string; label: string };
  /** How many more there are to see after this one. */
  left: number;
  /** Seconds until the words come in, once the reveal is done. */
  textAfter: number;
  onClose: () => void;
  children: ReactNode;
}) {
  const screen = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    const before = document.activeElement;
    screen.current?.focus();
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close.current();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (before instanceof HTMLElement) before.focus();
    };
  }, []);

  const after = (step: number) =>
    ({ animationDelay: `${textAfter + step * 0.12}s` }) as CSSProperties;

  return (
    <div
      ref={screen}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`${intro}: ${title}`}
      className="fixed inset-0 z-[100] flex flex-col items-center overflow-y-auto overflow-x-hidden bg-black px-6 py-10 text-center text-white outline-none animate-[fade-in_0.25s_ease-out]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_50%_55%_at_50%_38%,#27272a,transparent)]"
      />
      <div className="relative my-auto flex w-full flex-col items-center">
        {children}
        <p
          className="celebrate-rise mt-10 font-mono text-base text-zinc-400 sm:mt-12"
          style={after(0)}
        >
          {intro}
        </p>
        <h2
          className="celebrate-rise mt-2 max-w-3xl text-balance font-sans text-4xl font-bold tracking-tighter sm:text-6xl"
          style={after(1)}
        >
          {title}
        </h2>
        <div className="celebrate-rise mt-4 max-w-md font-mono" style={after(2)}>
          <p className="text-base leading-7 text-zinc-300">{note}</p>
          {detail && <p className="mt-2 text-sm text-zinc-500">{detail}</p>}
        </div>
        <div className="celebrate-rise mt-9 flex flex-wrap justify-center gap-3" style={after(3)}>
          <Link
            href={link.href}
            onClick={onClose}
            className="inline-flex h-11 items-center justify-center gap-2 bg-white px-6 font-mono text-sm font-semibold text-black transition-colors hover:bg-zinc-200"
          >
            {link.label} <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="h-11 border border-zinc-700 bg-zinc-900 px-6 font-mono text-sm text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white"
          >
            {left > 0 ? `Next (${left} more)` : "Close"}
          </button>
        </div>
      </div>
    </div>
  );
}
