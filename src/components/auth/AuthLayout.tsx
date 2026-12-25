import Image from "next/image";
import type React from "react";
import { LeftBracket, RightBracket } from "@/components/brand/Brackets";

const BRACKET =
  "absolute top-24 h-52 text-zinc-900 sm:h-64 lg:fixed lg:top-1/2 lg:h-[min(68vh,620px)] lg:-translate-y-1/2 lg:text-zinc-800";

/** The frame around signing in, signing up and resetting a password. */
export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-dvh flex-col items-center overflow-x-clip bg-black px-6 pb-16 font-mono text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_50%_60%_at_50%_45%,#1c1c20,transparent)]"
      />
      <LeftBracket
        className={`${BRACKET} -left-16 sm:left-2 lg:left-auto lg:right-[calc(50%+260px)]`}
      />
      <RightBracket
        className={`${BRACKET} -right-14 sm:right-2 lg:right-auto lg:left-[calc(50%+260px)]`}
      />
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
