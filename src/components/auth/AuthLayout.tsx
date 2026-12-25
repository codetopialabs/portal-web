import Image from "next/image";
import type React from "react";

const TOP_ARM = "M330 87 C265 100 217 150 217 215 V285 C217 360 150 418 75 418 H12";
const BOTTOM_ARM = "M330 749 C265 736 217 686 217 621 V551 C217 476 150 418 75 418 H12";
const ANGLE = "M97 66 L441 410 L86 823";
const SLASH = "M180 277 L30 586";

/** A line of the logo, with a light that runs along it. */
function Stroke({ d, delay = 0 }: { d: string; delay?: number }) {
  return (
    <>
      <path d={d} className="stroke-zinc-900 lg:stroke-zinc-800" />
      <path
        d={d}
        pathLength={1}
        strokeWidth={5}
        strokeLinecap="round"
        className="auth-beam stroke-white"
        style={{ animationDelay: `${delay}s` }}
      />
    </>
  );
}

/** The two ends of the Codetopia logo, drawn large on either side of the form. */
function Brackets() {
  const shared =
    "pointer-events-none absolute top-24 h-52 w-auto fill-none sm:h-64 lg:fixed lg:top-1/2 lg:h-[min(68vh,620px)] lg:-translate-y-1/2";
  return (
    <div aria-hidden="true">
      <svg
        role="presentation"
        viewBox="0 0 460 836"
        strokeWidth={36}
        className={`${shared} -left-16 sm:left-2 lg:left-auto lg:right-[calc(50%+260px)]`}
      >
        <Stroke d={TOP_ARM} />
        <Stroke d={BOTTOM_ARM} />
        <circle cx={387} cy={77} r={58} className="fill-zinc-900 lg:fill-zinc-800" />
        <circle cx={387} cy={759} r={58} className="fill-zinc-900 lg:fill-zinc-800" />
      </svg>
      <svg
        role="presentation"
        viewBox="0 0 480 890"
        strokeWidth={36}
        className={`${shared} -right-14 sm:right-2 lg:right-auto lg:left-[calc(50%+260px)]`}
      >
        <Stroke d={SLASH} delay={2.4} />
        <Stroke d={ANGLE} delay={2.6} />
      </svg>
    </div>
  );
}

/** The frame around signing in, signing up and resetting a password. */
export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-dvh flex-col items-center overflow-x-clip bg-black px-6 pb-16 font-mono text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_50%_60%_at_50%_45%,#1c1c20,transparent)]"
      />
      <Brackets />
      <Image
        src="/logos/codetopia-community.png"
        alt="Codetopia Community"
        width={180}
        height={48}
        className="relative mt-8 h-8 w-auto object-contain lg:mt-10"
        priority
      />
      <div className="relative flex w-full flex-1 items-start justify-center pt-20 lg:items-center lg:pt-12 [&_h1+p]:text-center [&_h1]:text-balance [&_h1]:text-center [&_h1]:text-5xl [&_h1]:tracking-tighter">
        {children}
      </div>
    </main>
  );
}
