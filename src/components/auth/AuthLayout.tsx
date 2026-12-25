import Image from "next/image";
import type React from "react";
import { BracketField } from "@/components/brand/BracketField";

/** The frame around signing in, signing up and resetting a password. */
export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-dvh flex-col items-center overflow-x-clip bg-black px-6 pb-16 font-mono text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_50%_60%_at_50%_45%,#1c1c20,transparent)]"
      />
      <BracketField className="pointer-events-none absolute inset-x-0 top-0 h-dvh w-full lg:fixed" />
      <Image
        src="/logos/codetopia-community.png"
        alt="Codetopia Community"
        width={180}
        height={48}
        className="relative mt-8 h-8 w-auto self-start object-contain lg:ml-4 lg:mt-10"
        priority
      />
      <div className="relative flex w-full flex-1 items-start justify-center pt-20 lg:items-center lg:pt-12">
        {children}
      </div>
    </main>
  );
}
