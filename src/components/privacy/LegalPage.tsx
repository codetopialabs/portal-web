import Image from "next/image";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import type { LegalSection } from "@/data/legal";
import { LEGAL_UPDATED } from "@/data/legal";

export function LegalPage({ title, sections }: { title: string; sections: LegalSection[] }) {
  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      <header className="border-b border-white/5 px-5 py-6 sm:px-8">
        <Link href="/" className="inline-block">
          <Image
            src="/logos/codetopia-community.png"
            alt="Codetopia Community portal"
            width={180}
            height={48}
            className="h-8 w-auto object-contain"
            priority
          />
        </Link>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-14 sm:px-8">
        <h1 className="font-sans text-4xl font-bold uppercase leading-tight tracking-tighter md:text-6xl">
          {title}
        </h1>
        <p className="mt-4 font-mono text-sm text-zinc-400">Last updated: {LEGAL_UPDATED}</p>

        <div className="mt-12 divide-y divide-zinc-800">
          {sections.map((section) => (
            <section
              key={section.title}
              className="grid gap-4 py-8 md:grid-cols-[240px_1fr] md:gap-12"
            >
              <h2 className="font-sans text-lg font-bold uppercase tracking-tight">
                {section.title}
              </h2>
              <div className="space-y-4 text-sm leading-relaxed text-zinc-300">
                {section.text && <p>{section.text}</p>}
                {section.points && (
                  <ul className="list-disc space-y-2 pl-5">
                    {section.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          ))}
          <section className="grid gap-4 py-8 md:grid-cols-[240px_1fr] md:gap-12">
            <h2 className="font-sans text-lg font-bold uppercase tracking-tight">Contact</h2>
            <p className="text-sm leading-relaxed text-zinc-300">
              Codetopia, Accra, Ghana. Email{" "}
              <a href="mailto:hello@codetopia.org" className="text-white underline">
                hello@codetopia.org
              </a>
              .
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
