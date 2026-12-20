/**
 * Tap-to-open question cards. Plain HTML details, so it works without JavaScript and search engines can read the answers.
 * Layout follows the client's reference (coppermaster.in shop page): full-width compact cards stacked
 * close together, a small triangle on the left that turns when the card opens, answer underneath.
 */
export default function FaqList({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <div className="space-y-2">
      {faqs.map((f) => (
        <details key={f.q} className="group rounded-lg border border-fg/15 bg-surface px-4 py-3 transition open:border-fg/30">
          <summary className="flex cursor-pointer list-none items-baseline gap-2.5 text-[15px] font-semibold leading-snug text-fg marker:hidden [&::-webkit-details-marker]:hidden">
            <span aria-hidden className="inline-block shrink-0 text-[10px] text-fg/80 transition-transform group-open:rotate-90">
              ▶
            </span>
            <span>{f.q}</span>
          </summary>
          <p className="mt-2 text-[15px] leading-relaxed text-fg/75">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
