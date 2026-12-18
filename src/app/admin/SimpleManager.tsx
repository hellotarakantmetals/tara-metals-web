"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, thumb, type PhotoRef } from "./client";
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

const config: Record<
  KindName,
  { heading: string; add: string; empty: string; remove: string; fields: Field[]; defaults: Values; summary: (e: Entry) => { title: string; subtitle?: string; image?: string } }
> = {
  gallery: {
    heading: "Gallery photos",
    add: "＋ Add photo",
    empty: "No gallery photos yet.",
    remove: "Remove this photo from the gallery?",
    defaults: { photo: null, caption: "", tag: "", square: false },
    fields: [
      { name: "photo", label: "Photo", type: "photo" },
      { name: "caption", label: "Caption", type: "text", placeholder: "For example Brass pooja thali set" },
      { name: "tag", label: "Group", type: "text", suggest: true, hint: "The filter button it appears under on the website, like Cookware or Idols. Use the same spelling to group photos." },
      { name: "square", label: "This photo has text or a logo on it", type: "checkbox", hint: "Keeps the whole photo visible instead of cutting the edges." },
    ],
    summary: (e) => ({
      title: String(e.caption ?? ""),
      subtitle: String(e.tag ?? ""),
      image: (e.photo as PhotoRef | null)?.url || (e.fallbackImage as string | undefined),
    }),
  },
  faqs: {
    heading: "Questions customers ask (FAQs)",
    add: "＋ Add question",
    empty: "No questions yet.",
    remove: "Remove this question?",
    defaults: { question: "", answer: "", group: "" },
    fields: [
      { name: "question", label: "Question", type: "text" },
      { name: "answer", label: "Answer", type: "textarea" },
      { name: "group", label: "Section", type: "text", suggest: true, hint: "For example Ordering & Wholesale. Use the same spelling to keep questions together." },
    ],
    summary: (e) => ({ title: String(e.question ?? ""), subtitle: String(e.group ?? "") }),
  },
  reviews: {
    heading: "Customer reviews",
    add: "＋ Add review",
    empty: "No reviews yet. Reviews appear on the home page once you add the first one.",
    remove: "Remove this review?",
    defaults: { name: "", text: "", rating: 5 },
    fields: [
      { name: "name", label: "Customer name", type: "text" },
      { name: "text", label: "What they said", type: "textarea" },
      { name: "rating", label: "Stars", type: "stars" },
    ],
    summary: (e) => ({ title: `${"★".repeat(Number(e.rating) || 5)}  ${e.name ?? ""}`, subtitle: String(e.text ?? "") }),
  },
};

function EntryForm({
  kind,
  entry,
  suggestions,
  onDone,
}: {
  kind: KindName;
  entry: Entry | null;
  suggestions: Record<string, string[]>;
  onDone: (saved: boolean) => void;
}) {
  const cfg = config[kind];
  const [values, setValues] = useState<Values>(() => ({ ...cfg.defaults, ...(entry ?? {}) }));
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (name: string, value: unknown) => setValues((all) => ({ ...all, [name]: value }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    for (const f of cfg.fields) {
      const v = values[f.name];
      if ((f.type === "text" || f.type === "textarea") && !String(v ?? "").trim()) return setError(`Please fill in “${f.label}”.`);
      if (f.type === "photo" && !v) return setError("Please add a photo.");
    }
    setBusy(true);
    setError("");
    const body: Values = {};
    for (const f of cfg.fields) {
      const v = values[f.name];
      body[f.name] = f.type === "photo" ? { assetId: (v as PhotoRef).assetId } : v;
    }
    const res = entry ? await api("PUT", `/api/admin/${kind}/${entry._id}`, body) : await api("POST", `/api/admin/${kind}`, body);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    onDone(true);
  }

  return (
    <form onSubmit={save} className={`${ui.card} space-y-5 border-burgundy/40`} noValidate>
      {cfg.fields.map((f) => {
        const id = `${kind}-${f.name}`;
        return (
          <div key={f.name}>
            {f.type === "checkbox" ? (
              <label className="flex cursor-pointer items-start gap-3">
                <input type="checkbox" checked={Boolean(values[f.name])} onChange={(e) => set(f.name, e.target.checked)} className="mt-0.5 h-6 w-6 shrink-0 accent-burgundy" />
                <span>
                  <span className="block text-base font-semibold text-fg">{f.label}</span>
                  {f.hint && <span className="block text-sm text-fg/60">{f.hint}</span>}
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
                    />
                    {f.suggest && (
                      <datalist id={`${id}-list`}>
                        {(suggestions[f.name] ?? []).map((s) => (
                          <option key={s} value={s} />
                        ))}
                      </datalist>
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
                        className={`h-12 w-12 rounded-xl text-3xl leading-none ${n <= Number(values[f.name]) ? "text-amber-500" : "text-fg/25"}`}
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
      {error && (
        <p className={ui.error} role="alert">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="submit" disabled={busy || uploading} className={ui.btn}>
          {busy ? "Saving…" : uploading ? "Uploading photo…" : "Save to website"}
        </button>
        <button type="button" onClick={() => onDone(false)} className={ui.btn2}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/** One list screen for gallery photos, FAQs and reviews: add, change, remove. */
export default function SimpleManager({ kind, items }: { kind: KindName; items: Entry[] }) {
  const cfg = config[kind];
  const router = useRouter();
  const [editing, setEditing] = useState<string | null>(null); // an entry id, or "new"
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const suggestions: Record<string, string[]> = {};
  for (const f of cfg.fields.filter((f) => f.suggest)) {
    suggestions[f.name] = Array.from(new Set(items.map((i) => String(i[f.name] ?? "")).filter(Boolean)));
  }

  function done(saved: boolean) {
    setEditing(null);
    if (saved) {
      setNotice("Saved. Your website will show the change within a minute.");
      router.refresh();
    }
  }

  async function remove(entry: Entry) {
    if (!window.confirm(cfg.remove)) return;
    setBusyId(entry._id);
    const res = await api("DELETE", `/api/admin/${kind}/${entry._id}`);
    setBusyId(null);
    if (!res.ok) return window.alert(res.error);
    setNotice("Removed.");
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl">{cfg.heading}</h1>
        {editing !== "new" && (
          <button
            type="button"
            className={ui.btn}
            onClick={() => {
              setNotice("");
              setEditing("new");
            }}
          >
            {cfg.add}
          </button>
        )}
      </div>

      {notice && (
        <p className={ui.success} role="status">
          {notice}
        </p>
      )}
      {editing === "new" && <EntryForm kind={kind} entry={null} suggestions={suggestions} onDone={done} />}

      {items.length === 0 && editing !== "new" ? (
        <p className={ui.card}>{cfg.empty}</p>
      ) : (
        <ul className={kind === "gallery" ? "grid gap-3 sm:grid-cols-2" : "space-y-3"}>
          {items.map((entry) => {
            if (editing === entry._id) {
              return (
                <li key={entry._id} className={kind === "gallery" ? "sm:col-span-2" : ""}>
                  <EntryForm kind={kind} entry={entry} suggestions={suggestions} onDone={done} />
                </li>
              );
            }
            const s = cfg.summary(entry);
            return (
              <li key={entry._id} className={`${ui.card} flex gap-3 !p-3 ${busyId === entry._id ? "opacity-50" : ""}`}>
                {kind === "gallery" && (
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-canvas-alt">
                    {s.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumb(s.image, 200)} alt="" className="h-full w-full object-cover" loading="lazy" />
                    )}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-base font-semibold text-fg">{s.title}</p>
                  {s.subtitle && <p className="line-clamp-2 text-sm text-fg/60">{s.subtitle}</p>}
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      className={ui.btn2}
                      onClick={() => {
                        setNotice("");
                        setEditing(entry._id);
                      }}
                    >
                      Edit
                    </button>
                    <button type="button" className={ui.btnDanger} onClick={() => remove(entry)} disabled={busyId === entry._id}>
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
