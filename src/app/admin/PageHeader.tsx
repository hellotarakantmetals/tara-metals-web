import { ExternalIcon, GlobeIcon } from "./AdminIcons";

export type ShownOn = { label: string; href: string };

/** The "this appears on your website here" chips, so the owner always knows where a change ends up. */
export function ShownOnChips({ places, intro = "Shows on your website:" }: { places: ShownOn[]; intro?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="inline-flex items-center gap-1.5 text-burgundy/70">
        <GlobeIcon className="h-4 w-4" /> {intro}
      </span>
      {places.map((p) => (
        <a
          key={p.href + p.label}
          href={p.href}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-full border border-burgundy/25 bg-burgundy/[0.06] px-3 py-1 font-semibold text-burgundy transition hover:bg-burgundy/10"
        >
          {p.label} <ExternalIcon className="h-3.5 w-3.5" />
        </a>
      ))}
    </div>
  );
}

export default function PageHeader({
  title,
  description,
  places,
  action,
}: {
  title: string;
  description?: string;
  places?: ShownOn[];
  action?: React.ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
      <div className="min-w-0 flex-1 basis-72">
        <h1 className="text-[1.9rem] leading-tight sm:text-4xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-xl text-[15px] text-burgundy/70">{description}</p>}
        {places && places.length > 0 && (
          <div className="mt-3">
            <ShownOnChips places={places} />
          </div>
        )}
      </div>
      {action && <div className="max-w-full shrink-0">{action}</div>}
    </header>
  );
}
