import Image from "next/image";
import type React from "react";
import communityPhoto from "@/assets/community.jpg";

/** The frame around signing in, signing up and resetting a password. */
export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-black font-mono text-white lg:grid lg:grid-cols-2">
      <section className="relative flex h-56 flex-col justify-between overflow-hidden p-6 sm:h-72 lg:sticky lg:top-0 lg:h-screen lg:p-12">
        <Image
          src={communityPhoto}
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover grayscale"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/40" />
        <Image
          src="/logos/codetopia-community.png"
          alt="Codetopia Community"
          width={180}
          height={48}
          className="relative h-8 w-auto self-start object-contain"
          priority
        />
        <div className="relative">
          <p className="font-sans text-4xl font-bold uppercase leading-[0.95] tracking-tighter sm:text-5xl xl:text-7xl">
            Where builders
            <br />
            grow.
          </p>
          <p className="mt-6 hidden max-w-md text-base leading-7 text-zinc-300 lg:block">
            Do real work with other people in tech, learn from them, and keep a record of how far
            you've come.
          </p>
        </div>
      </section>
      <section className="flex items-center justify-center px-6 py-12 lg:min-h-screen lg:px-12">
        {children}
      </section>
    </main>
  );
}
