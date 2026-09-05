import type { ReactNode } from "react";

export function PageHero({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <section className="border-border/60 border-b">
      <div className="mx-auto max-w-6xl px-5 py-12">
        {eyebrow && <p className="text-primary text-xs font-semibold tracking-wide uppercase">{eyebrow}</p>}
        <h1 className="font-display mt-2 text-3xl font-bold sm:text-4xl">{title}</h1>
        {subtitle && <p className="text-muted-foreground mt-3 max-w-2xl text-sm leading-7">{subtitle}</p>}
      </div>
    </section>
  );
}

export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-5 py-12 text-sm leading-7 [&_h2]:font-display [&_h2]:pt-4 [&_h2]:text-xl [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_p]:text-muted-foreground [&_li]:text-muted-foreground">
      {children}
    </div>
  );
}
