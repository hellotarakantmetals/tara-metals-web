import Link from "next/link";
import JsonLd from "./JsonLd";
import { breadcrumbSchema } from "@/lib/seo";

type Crumb = { name: string; path: string };

export default function PageHero({
  eyebrow,
  title,
  intro,
  crumbs,
  children,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  crumbs: Crumb[];
  children?: React.ReactNode;
}) {
  const trail = [{ name: "Home", path: "/" }, ...crumbs];
  return (
    <section className="relative overflow-hidden border-b border-white/[0.06]">
      <div className="pointer-events-none absolute inset-0 bg-gold-glow opacity-70" />
      <Mandala className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] text-gold/[0.06]" />
      <div className="container relative py-16 md:py-24">
        <nav aria-label="Breadcrumb" className="mb-8 text-xs uppercase tracking-[0.1em] text-white/40">
          <ol className="flex flex-wrap items-center gap-2">
            {trail.map((c, i) => (
              <li key={c.path} className="flex items-center gap-2">
                {i < trail.length - 1 ? (
                  <Link href={c.path} className="hover:text-white">{c.name}</Link>
                ) : (
                  <span aria-current="page" className="text-white/80">{c.name}</span>
                )}
                {i < trail.length - 1 && <span aria-hidden className="text-white/20">/</span>}
              </li>
            ))}
          </ol>
        </nav>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-5 max-w-3xl text-[2.6rem] leading-[1.08] tracking-tight md:text-[3.4rem]">{title}</h1>
        {intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/65">{intro}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
      <JsonLd data={breadcrumbSchema(trail)} />
    </section>
  );
}

export function Mandala({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} fill="none" stroke="currentColor" strokeWidth="0.6" aria-hidden>
      {Array.from({ length: 16 }).map((_, i) => (
        <ellipse key={i} cx="100" cy="100" rx="90" ry="34" transform={`rotate(${i * 11.25} 100 100)`} />
      ))}
      <circle cx="100" cy="100" r="96" />
      <circle cx="100" cy="100" r="60" strokeDasharray="2 4" />
      <circle cx="100" cy="100" r="22" />
    </svg>
  );
}
