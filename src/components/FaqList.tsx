/** Tap-to-open question cards. Plain HTML details, so it works without JavaScript and search engines can read the answers. */
export default function FaqList({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <div className="mx-auto max-w-3xl space-y-3">
      {faqs.map((f) => (
        <details key={f.q} className="group rounded-2xl border border-fg/15 bg-surface/80 px-5 py-4 transition open:border-accent/30">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-fg marker:hidden md:text-lg [&::-webkit-details-marker]:hidden">
            <span>{f.q}</span>
            <span aria-hidden className="text-2xl leading-none text-accent transition group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="mt-3 leading-relaxed text-fg/75">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
