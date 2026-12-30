import Link from "next/link";
import PageHero from "./PageHero";
import { legalNav, POLICY_UPDATED } from "@/lib/site";

export default function LegalPage({ title, path, intro, children }: { title: string; path: string; intro: string; children: React.ReactNode }) {
  return (
    <>
      <PageHero title={title} intro={intro} crumbs={[{ name: title, path }]} />
      <section className="section !pt-10">
        <div className="container grid gap-12 lg:grid-cols-12">
          <article className="prose-legal lg:col-span-8">
            <p className="text-sm text-burgundy/70">Last updated: {POLICY_UPDATED}</p>
            {children}
          </article>
          <aside className="lg:col-span-4">
            <nav aria-label="Policies" className="card p-6 lg:sticky lg:top-28">
              <h2 className="font-sans text-sm font-semibold uppercase tracking-widest text-burgundy">All policies</h2>
              <ul className="mt-4 space-y-2">
                {legalNav.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} aria-current={l.href === path ? "page" : undefined} className={`block rounded-lg px-3 py-2 text-sm ${l.href === path ? "bg-burgundy/10 text-burgundy" : "text-burgundy/80 hover:text-burgundy"}`}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>
      </section>
    </>
  );
}
