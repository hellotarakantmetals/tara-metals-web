"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "@/lib/toast";
import { CheckIcon, ExternalIcon, ImageIcon, PencilIcon, PlusIcon, TrashIcon } from "./AdminIcons";
import { api, thumb, type PhotoRef } from "./client";
import PageHeader, { type ShownOn } from "./PageHeader";
import PhotoPicker from "./PhotoPicker";
import { ui } from "./ui";

type Field = {
  name: string;
  label: string;
  type: "text" | "textarea" | "stars" | "photo" | "checkbox";
  hint?: string;
  placeholder?: string;
  /** Offer the values already used elsewhere in the list, so spelling stays the same. */
  suggest?: boolean;
};

type Entry = Record<string, unknown> & { _id: string };
type Values = Record<string, unknown>;
type KindName = "gallery" | "faqs" | "reviews";

type Config = {
  heading: string;
  description: string;
  places: ShownOn[];
  add: string;
  /** What one entry is called, for the edit title. */
  noun: string;
  empty: string;
  remove: string;
  fields: Field[];
  defaults: Values;
  /** Where to send the owner after saving, and what to tell them. */
  saved: (values: Values, isNew: boolean) => { text: string; place: ShownOn };
};

const config: Record<KindName, Config> = {
  gallery: {
    heading: "Gallery",
    description: "The photos on your Gallery page. Visitors can tap a group button to see only those photos.",
    places: [{ label: "Gallery page", href: "/gallery" }],
    add: "Add photo",
    noun: "photo",
    empty: "No gallery photos yet. Press “Add photo” to add the first one.",
    remove: "Remove this photo from the gallery?",
    defaults: { photo: null, caption: "", tag: "", square: false },
    fields: [
      { name: "photo", label: "Photo", type: "photo" },
      { name: "caption", label: "Caption", type: "text", placeholder: "For example Brass pooja thali set" },
      { name: "tag", label: "Group", type: "text", suggest: true, hint: "Pick the group it belongs to, or type a new one. Each group gets its own button on the Gallery page." },
      { name: "square", label: "This photo has text or a logo on it", type: "checkbox", hint: "Keeps the whole photo visible instead of cutting the edges." },
    ],
    saved: (v, isNew) => ({
      text: isNew
        ? `Photo added to the Gallery page${String(v.tag ?? "").trim() ? ` under “${String(v.tag).trim()}”` : ""}. New photos show first.`
        : "Photo updated on the Gallery page.",
      place: { label: "See the Gallery page", href: "/gallery" },
    }),
  },
  faqs: {
    heading: "FAQs",
    description: "Questions customers often ask. They appear on your FAQs page, and the newest ones also on the home page.",
    places: [
      { label: "FAQs page", href: "/faqs" },
      { label: "Home page", href: "/#faq-heading" },
    ],
    add: "Add question",
    noun: "question",
    empty: "No questions yet. Press “Add question” to add the first one.",
    remove: "Remove this question?",
    defaults: { question: "", answer: "", group: "" },
    fields: [
      { name: "question", label: "Question", type: "text" },
      { name: "answer", label: "Answer", type: "textarea" },
      { name: "group", label: "Section", type: "text", suggest: true, hint: "For example Ordering & Wholesale. Questions with the same section are shown together." },
    ],
    saved: (v, isNew) => ({
      text: isNew ? `Question added to the FAQs page${String(v.group ?? "").trim() ? ` under “${String(v.group).trim()}”` : ""}.` : "Question updated on the FAQs page.",
      place: { label: "See the FAQs page", href: "/faqs" },
    }),
  },
  reviews: {
    heading: "Reviews",
    description: "What customers say about you. Reviews appear on the home page, newest first.",
    places: [{ label: "Home page", href: "/" }],
    add: "Add review",
    noun: "review",
    empty: "No reviews yet. Reviews appear on the home page once you add the first one.",
    remove: "Remove this review?",
    defaults: { name: "", text: "", rating: 5 },
    fields: [
      { name: "name", label: "Customer name", type: "text" },
      { name: "text", label: "What they said", type: "textarea" },
      { name: "rating", label: "Stars", type: "stars" },
    ],
    saved: (_v, isNew) => ({
      text: isNew ? "Review added to the home page." : "Review updated on the home page.",
      place: { label: "See the home page", href: "/" },
    }),
  },
};

/* ───────────────── live previews: how the entry will look on the website ───────────────── */

function PreviewFrame({ page, children, note }: { page: string; children: React.ReactNode; note: React.ReactNode }) {
  return (
    <aside className="lg:sticky lg:top-6" aria-label="Preview">
      <p className="mb-2 text-sm font-semibold text-burgundy/70">How it will look on your website</p>
      <div className="overflow-hidden rounded-2xl border border-burgundy/20 bg-bone shadow-sm">
        <div className="flex items-center gap-1.5 border-b border-burgundy/15 bg-bone px-3 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
          <span className="ml-2 truncate rounded-md bg-burgundy/10 px-2.5 py-0.5 text-xs text-burgundy/70">{page}</span>
        </div>
        <div className="p-4">{children}</div>
      </div>
      <div className="mt-3 flex gap-2 text-sm text-burgundy/80">{note}</div>
    </aside>
  );
}

function GalleryPreview({ values, tags }: { values: Values; tags: string[] }) {
  const photo = values.photo as PhotoRef | null;
  const caption = String(values.caption ?? "").trim();
  const tag = String(values.tag ?? "").trim();
  const isNewTag = tag !== "" && !tags.some((t) => t.toLowerCase() === tag.toLowerCase());
  const pills = ["All", ...tags.filter((t) => t.toLowerCase() !== tag.toLowerCase()).slice(0, 3), ...(tag ? [tag] : [])];

  return (
    <PreviewFrame
      page="Gallery page"
      note={
        <>
          <span aria-hidden>📍</span>
          <span>
            {tag ? (
              <>
                Shows <b>first</b> in <b>All</b> and under the <b>“{tag}”</b> button.
                {isNewTag && " This is a new group, so a new button will be added."}
              </>
            ) : (
              "Choose a group so the photo gets its place on the page."
            )}
          </span>
        </>
      }
    >
      <div className="mb-3 flex flex-wrap gap-1.5">
        {pills.map((p) => (
          <span key={p} className={`rounded-full border px-3 py-1 text-xs ${p === tag ? "border-burgundy bg-burgundy text-bone" : "border-burgundy/20 text-burgundy/70"}`}>
            {p}
          </span>
        ))}
      </div>
      <div className="overflow-hidden rounded-2xl border border-burgundy/15 bg-bone shadow-sm">
        <div className="relative aspect-square bg-burgundy/[0.06]">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb(photo.url, 600)} alt="" className={`h-full w-full ${values.square ? "object-contain" : "object-cover"}`} />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-burgundy/50">
              <ImageIcon className="h-10 w-10" />
              <span className="text-sm">Your photo appears here</span>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <span className={`text-sm ${caption ? "text-burgundy" : "text-burgundy/50"}`}>{caption || "Your caption"}</span>
          <span className="shrink-0 text-[11px] uppercase tracking-widest text-burgundy">{tag || "Group"}</span>
        </div>
      </div>
    </PreviewFrame>
  );
}

function FaqPreview({ values }: { values: Values }) {
  const q = String(values.question ?? "").trim();
  const a = String(values.answer ?? "").trim();
  const group = String(values.group ?? "").trim();
  return (
    <PreviewFrame
      page="FAQs page"
      note={
        <>
          <span aria-hidden>📍</span>
          <span>
            Shows on the <b>FAQs page</b>
            {group ? (
              <>
                {" "}
                under <b>“{group}”</b>
              </>
            ) : null}
            , at the top of its section. The newest questions also show on the home page.
          </span>
        </>
      }
    >
      {group && <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-burgundy">{group}</p>}
      <details open className="rounded-2xl border border-burgundy/15 bg-bone p-4 shadow-sm">
        <summary className="flex list-none items-start justify-between gap-3 font-display text-base text-burgundy marker:hidden">
          <span className={q ? "" : "text-burgundy/50"}>{q || "Your question"}</span>
          <span className="text-burgundy" aria-hidden>
            +
          </span>
        </summary>
        <p className={`mt-2 text-sm leading-relaxed ${a ? "text-burgundy/70" : "text-burgundy/50"}`}>{a || "Your answer"}</p>
      </details>
    </PreviewFrame>
  );
}

function ReviewPreview({ values }: { values: Values }) {
  const rating = Math.min(5, Math.max(1, Number(values.rating) || 5));
  const name = String(values.name ?? "").trim();
  const text = String(values.text ?? "").trim();
  return (
    <PreviewFrame
      page="Home page · Customer reviews"
      note={
        <>
          <span aria-hidden>📍</span>
          <span>
            Shows in the <b>Customer reviews</b> section of the home page, as the <b>newest</b> review.
          </span>
        </>
      }
    >
      <div className="rounded-2xl border border-burgundy/15 bg-bone p-5 shadow-sm">
        <p className="text-lg tracking-wider text-marigold" aria-label={`${rating} stars`}>
          {"★".repeat(rating)}
          <span className="text-burgundy/20">{"★".repeat(5 - rating)}</span>
        </p>
        <p className={`mt-2 text-sm leading-relaxed ${text ? "text-burgundy/80" : "text-burgundy/50"}`}>{text ? `“${text}”` : "“What the customer said”"}</p>
        <p className={`mt-3 text-sm font-semibold ${name ? "text-burgundy" : "text-burgundy/50"}`}>{name || "Customer name"}</p>
      </div>
    </PreviewFrame>
  );
}

/* ───────────────── the add / edit form ───────────────── */

function EntryForm({
  kind,
  entry,
  suggestions,
  onDone,
}: {
  kind: KindName;
  entry: Entry | null;
  suggestions: Record<string, string[]>;
  onDone: (result: { id: string; values: Values; isNew: boolean } | null) => void;
}) {
  const cfg = config[kind];
  const [values, setValues] = useState<Values>(() => ({ ...cfg.defaults, ...(entry ?? {}) }));
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (name: string, value: unknown) => setValues((all) => ({ ...all, [name]: value }));

  function fail(text: string) {
    setError(text);
    toast.error(text, "entry");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    for (const f of cfg.fields) {
      const v = values[f.name];
      if ((f.type === "text" || f.type === "textarea") && !String(v ?? "").trim()) return fail(`Please fill in “${f.label}”.`);
      if (f.type === "photo" && !v) return fail("Please add a photo.");
    }
    setBusy(true);
    setError("");
    const body: Values = {};
    for (const f of cfg.fields) {
      const v = values[f.name];
      body[f.name] = f.type === "photo" ? { assetId: (v as PhotoRef).assetId } : v;
    }
    const res = entry ? await api("PUT", `/api/admin/${kind}/${entry._id}`, body) : await api<{ id: string }>("POST", `/api/admin/${kind}`, body);
    setBusy(false);
    if (!res.ok) return fail(res.error);
    const id = entry ? entry._id : String((res.data as { id?: string }).id ?? "");
    onDone({ id, values, isNew: !entry });
  }

  const preview =
    kind === "gallery" ? <GalleryPreview values={values} tags={suggestions.tag ?? []} /> : kind === "faqs" ? <FaqPreview values={values} /> : <ReviewPreview values={values} />;

  return (
    <form onSubmit={save} className={`${ui.card} border-burgundy/30 ring-4 ring-burgundy/[0.06]`} noValidate>
      <h2 className="mb-5 text-2xl">{entry ? `Edit ${cfg.noun}` : cfg.add}</h2>
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-5">
          {cfg.fields.map((f) => {
            const id = `${kind}-${f.name}`;
            return (
              <div key={f.name}>
                {f.type === "checkbox" ? (
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-burgundy/15 bg-bone p-3.5">
                    <input type="checkbox" checked={Boolean(values[f.name])} onChange={(e) => set(f.name, e.target.checked)} className="mt-0.5 h-6 w-6 shrink-0 accent-burgundy" />
                    <span>
                      <span className="block text-base font-semibold text-burgundy">{f.label}</span>
                      {f.hint && <span className="block text-sm text-burgundy/70">{f.hint}</span>}
                    </span>
                  </label>
                ) : (
                  <>
                    <label htmlFor={id} className={ui.label}>
                      {f.label}
                    </label>
                    {f.type === "photo" && (
                      <PhotoPicker
                        multiple={false}
                        photos={values[f.name] ? [values[f.name] as PhotoRef] : []}
                        onChange={(p) => set(f.name, p[0] ?? null)}
                        onBusyChange={setUploading}
                      />
                    )}
                    {f.type === "text" && (
                      <>
                        <input
                          id={id}
                          value={String(values[f.name] ?? "")}
                          onChange={(e) => set(f.name, e.target.value)}
                          className={ui.input}
                          placeholder={f.placeholder}
                          list={f.suggest ? `${id}-list` : undefined}
                          autoComplete="off"
                        />
                        {f.suggest && (suggestions[f.name] ?? []).length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Existing groups">
                            {(suggestions[f.name] ?? []).map((s) => (
                              <button
                                key={s}
                                type="button"
                                onClick={() => set(f.name, s)}
                                className={`rounded-full border px-3 py-1 text-sm font-semibold transition ${
                                  String(values[f.name] ?? "").trim().toLowerCase() === s.toLowerCase()
                                    ? "border-burgundy bg-burgundy text-bone"
                                    : "border-burgundy/20 bg-bone text-burgundy/80 hover:border-burgundy/40"
                                }`}
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                    {f.type === "textarea" && (
                      <textarea id={id} value={String(values[f.name] ?? "")} onChange={(e) => set(f.name, e.target.value)} rows={4} className={ui.input} />
                    )}
                    {f.type === "stars" && (
                      <div className="flex gap-1" role="radiogroup" aria-label={f.label}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            role="radio"
                            aria-checked={Number(values[f.name]) === n}
                            aria-label={`${n} star${n > 1 ? "s" : ""}`}
                            onClick={() => set(f.name, n)}
                            className={`h-12 w-12 rounded-xl text-3xl leading-none transition ${n <= Number(values[f.name]) ? "text-marigold" : "text-burgundy/20"}`}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                    )}
                    {f.hint && f.type !== "photo" && <p className={ui.hint}>{f.hint}</p>}
                  </>
                )}
              </div>
            );
          })}
        </div>
        {preview}
      </div>

      {error && (
        <p className={`${ui.error} mt-5`}>
          {error}
        </p>
      )}
      <div className="mt-6 flex flex-wrap gap-2 border-t border-burgundy/15 pt-5">
        <button type="submit" disabled={busy || uploading} className={ui.btn}>
          {busy ? "Saving…" : uploading ? "Uploading photo…" : "Save to website"}
        </button>
        <button type="button" onClick={() => onDone(null)} className={ui.btn2}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/* ───────────────── the list screens ───────────────── */

function Actions({ onEdit, onRemove, busy }: { onEdit: () => void; onRemove: () => void; busy: boolean }) {
  return (
    <div className="flex gap-1.5">
      <button type="button" onClick={onEdit} className={`${ui.btn2} !min-h-[40px] !px-3 !py-1.5 !text-sm`}>
        <PencilIcon className="h-4 w-4" /> Edit
      </button>
      <button type="button" onClick={onRemove} disabled={busy} className={`${ui.btnDanger} !min-h-[40px] !px-3 !py-1.5 !text-sm`} aria-label="Remove">
        <TrashIcon className="h-4 w-4" /> <span className="max-sm:sr-only">Remove</span>
      </button>
    </div>
  );
}

function GalleryTile({ entry, fresh, busy, onEdit, onRemove }: { entry: Entry; fresh: boolean; busy: boolean; onEdit: () => void; onRemove: () => void }) {
  const image = (entry.photo as PhotoRef | null)?.url || (entry.fallbackImage as string | undefined);
  return (
    <li className={`overflow-hidden rounded-2xl border bg-bone shadow-sm transition ${fresh ? "border-emerald-400 ring-4 ring-emerald-500/20" : "border-burgundy/15"} ${busy ? "opacity-50" : ""}`}>
      <button type="button" onClick={onEdit} className="relative block aspect-square w-full bg-burgundy/[0.06]" aria-label={`Edit ${String(entry.caption ?? "photo")}`}>
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumb(image, 500)} alt="" className={`h-full w-full ${entry.square ? "object-contain" : "object-cover"}`} loading="lazy" />
        )}
        {fresh && <span className="absolute left-2 top-2 rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-bone shadow">Just saved</span>}
      </button>
      <div className="p-3">
        <p className="line-clamp-2 min-h-[2.5rem] text-[15px] font-semibold leading-snug text-burgundy">{String(entry.caption ?? "")}</p>
        <div className="mt-2.5">
          <Actions onEdit={onEdit} onRemove={onRemove} busy={busy} />
        </div>
      </div>
    </li>
  );
}

/** One screen for gallery photos, FAQs and reviews: add, change, remove, and see where each one shows on the website. */
export default function SimpleManager({ kind, items }: { kind: KindName; items: Entry[] }) {
  const cfg = config[kind];
  const router = useRouter();
  const [editing, setEditing] = useState<string | null>(null); // an entry id, or "new"
  const [notice, setNotice] = useState<{ text: string; place: ShownOn } | null>(null);
  const [freshId, setFreshId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const suggestions: Record<string, string[]> = {};
  for (const f of cfg.fields.filter((f) => f.suggest)) {
    suggestions[f.name] =Array.from(new Set(items.map((i) => String(i[f.name] ?? "").trim()).filter(Boolean)));
  }

  // The photo form opens at the top; bring it into view.
  useEffect(() => {
    if (editing && kind === "gallery") formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [editing, kind]);

  function done(result: { id: string; values: Values; isNew: boolean } | null) {
    setEditing(null);
    if (result) {
      const saved = cfg.saved(result.values, result.isNew);
      setNotice(saved);
      toast.success(saved.text, "entry");
      setFreshId(result.id);
      router.refresh();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  async function remove(entry: Entry) {
    if (!window.confirm(cfg.remove)) return;
    setBusyId(entry._id);
    const res = await api("DELETE", `/api/admin/${kind}/${entry._id}`);
    setBusyId(null);
    if (!res.ok) return toast.error(res.error, "entry");
    toast.success(`${cfg.noun[0].toUpperCase()}${cfg.noun.slice(1)} removed from your website`, "entry");
    setNotice({ text: "Removed from your website.", place: cfg.places[0] });
    setFreshId(null);
    router.refresh();
  }

  const open = (id: string) => {
    setNotice(null);
    setFreshId(null);
    setEditing(id);
  };

  // Gallery photos are grouped the way visitors see them: one button per group.
  const groups: { name: string; entries: Entry[] }[] = [];
  if (kind === "gallery") {
    for (const e of items) {
      const name = String(e.tag ?? "").trim() || "No group";
      const g = groups.find((x) => x.name === name);
      if (g) g.entries.push(e);
      else groups.push({ name, entries: [e] });
    }
  }

  return (
    <div>
      <PageHeader
        title={cfg.heading}
        description={cfg.description}
        places={cfg.places}
        action={
          editing !== "new" && (
            <button type="button" className={ui.btn} onClick={() => open("new")}>
              <PlusIcon className="h-5 w-5" /> {cfg.add}
            </button>
          )
        }
      />

      {notice && (
        <div className={`${ui.success} mb-5 flex flex-wrap items-center justify-between gap-3`}>
          <span className="inline-flex items-center gap-2 font-semibold">
            <CheckIcon className="h-5 w-5 shrink-0" /> {notice.text}
          </span>
          <a href={notice.place.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold underline underline-offset-2">
            {notice.place.label} <ExternalIcon className="h-4 w-4" />
          </a>
        </div>
      )}
      {notice && <p className="-mt-3 mb-5 text-sm text-burgundy/70">It can take up to a minute to show on the live website.</p>}

      {(editing === "new" || (kind === "gallery" && editing)) && (
        <div ref={formRef} className="mb-8 scroll-mt-20">
          <EntryForm
            key={editing ?? "new"}
            kind={kind}
            entry={editing === "new" ? null : (items.find((i) => i._id === editing) ?? null)}
            suggestions={suggestions}
            onDone={done}
          />
        </div>
      )}

      {items.length === 0 && editing !== "new" ? (
        <p className={ui.card}>{cfg.empty}</p>
      ) : kind === "gallery" ? (
        <div className="space-y-9">
          {groups.map((g) => (
            <section key={g.name} aria-label={g.name}>
              <div className="mb-3">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <h2 className="text-2xl">{g.name}</h2>
                  <span className="text-sm font-semibold text-burgundy/70">
                    {g.entries.length} photo{g.entries.length === 1 ? "" : "s"}
                  </span>
                </div>
                <p className="text-sm text-burgundy/70">Shown under the “{g.name}” button on the Gallery page</p>
              </div>
              <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                {g.entries.map((entry) => (
                  <GalleryTile key={entry._id} entry={entry} fresh={freshId === entry._id} busy={busyId === entry._id} onEdit={() => open(entry._id)} onRemove={() => remove(entry)} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((entry) => {
            if (editing === entry._id) {
              return (
                <li key={entry._id}>
                  <EntryForm kind={kind} entry={entry} suggestions={suggestions} onDone={done} />
                </li>
              );
            }
            const fresh = freshId === entry._id;
            return (
              <li
                key={entry._id}
                className={`${ui.card} flex flex-wrap items-start justify-between gap-x-4 gap-y-3 !p-4 transition ${fresh ? "!border-emerald-400 ring-4 ring-emerald-500/20" : ""} ${busyId === entry._id ? "opacity-50" : ""}`}
              >
                <div className="min-w-0 flex-1 basis-64">
                  {kind === "faqs" ? (
                    <>
                      {entry.group ? <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-burgundy">{String(entry.group)}</p> : null}
                      <p className="text-base font-semibold text-burgundy">{String(entry.question ?? "")}</p>
                      <p className="mt-1 line-clamp-2 text-sm text-burgundy/70">{String(entry.answer ?? "")}</p>
                    </>
                  ) : (
                    <>
                      <p className="text-lg tracking-wider text-marigold" aria-label={`${entry.rating} stars`}>
                        {"★".repeat(Number(entry.rating) || 5)}
                      </p>
                      <p className="mt-1 line-clamp-3 text-[15px] text-burgundy/80">{String(entry.text ?? "")}</p>
                      <p className="mt-1.5 text-sm font-semibold text-burgundy">{String(entry.name ?? "")}</p>
                    </>
                  )}
                  {fresh && <p className="mt-2 inline-block rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-semibold text-bone">Just saved</p>}
                </div>
                <Actions onEdit={() => open(entry._id)} onRemove={() => remove(entry)} busy={busyId === entry._id} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
