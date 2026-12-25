import type { ReactNode } from "react";

export function AchievementSection({
  title,
  count,
  note,
  children,
}: {
  title: string;
  count: number;
  note?: string;
  children?: ReactNode;
}) {
  return (
    <section>
      <h2 className="flex items-baseline gap-2.5 font-sans text-2xl font-bold tracking-tight text-zinc-950">
        {title}
        {count > 0 && (
          <span className="font-mono text-base font-normal text-zinc-500">{count}</span>
        )}
      </h2>
      {note && <p className="mt-1 max-w-2xl font-mono text-sm leading-6 text-zinc-500">{note}</p>}
      {children && <div className="mt-5">{children}</div>}
    </section>
  );
}
