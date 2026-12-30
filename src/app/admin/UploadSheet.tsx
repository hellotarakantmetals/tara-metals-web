"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { Plan, PlanItem } from "@/lib/admin/sheet";
import { parseSheetRows, templateCsv, type ParseResult } from "@/lib/sheet-import";
import { toast } from "@/lib/toast";
import { CheckIcon, ExternalIcon } from "./AdminIcons";
import { api } from "./client";
import { readSheetFile, type SheetTab } from "./readSheet";
import { ui } from "./ui";

const SHOW = 100;

const STATUS: Record<PlanItem["status"], { label: string; badge: string }> = {
  new: { label: "New", badge: "bg-emerald-500/20 text-emerald-900" },
  update: { label: "Will be updated", badge: "bg-sky-500/20 text-sky-900" },
  same: { label: "No change", badge: "bg-burgundy/10 text-burgundy/70" },
  skip: { label: "Can't be added", badge: "bg-amber-500/20 text-amber-900" },
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function sizesText(i: PlanItem) {
  if (!i.sizes) return "";
  const parts = i.sizes.split(",").map((s) => s.trim());
  return i.unit && parts.every((s) => /^\d+(\.\d+)?$/.test(s)) ? `${i.sizes} ${i.unit}` : i.sizes;
}

function downloadTemplate() {
  const url = URL.createObjectURL(new Blob([templateCsv()], { type: "text/csv" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "tara-metals-products.csv" });
  a.click();
  URL.revokeObjectURL(url);
  toast.success("Empty sheet downloaded", "sheet");
}

export default function UploadSheet() {
  const input = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [tabs, setTabs] = useState<SheetTab[]>([]);
  const [tabIndex, setTabIndex] = useState(0);
  const [parsed, setParsed] = useState<ParseResult | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [busy, setBusy] = useState<"" | "reading" | "saving">("");
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ added: number; updated: number; newCategories: string[] } | null>(null);

  function fail(text: string) {
    setError(text);
    toast.error(text, "sheet");
  }

  function reset() {
    setTabs([]);
    setParsed(null);
    setPlan(null);
    setDone(null);
    setError("");
    setFileName("");
    if (input.current) input.current.value = "";
  }

  /** Reads one sheet of the file and asks the server what it would change. */
  async function check(tab: SheetTab) {
    const result = parseSheetRows(tab.rows);
    setParsed(result);
    setPlan(null);
    if (result.products.length === 0) return toast.error(result.problems[0] ?? "No products were found in this sheet.", "sheet");
    const res = await api<Plan>("POST", "/api/admin/product-sheet", { products: result.products, apply: false });
    if (!res.ok) return fail(res.error);
    setPlan(res.data);
    toast.success(`${plural(result.products.length, "product", "products")} read. Check the list, then press Save.`, "sheet");
  }

  async function choose(file: File | undefined) {
    if (!file) return;
    reset();
    setFileName(file.name);
    setBusy("reading");
    try {
      const all = await readSheetFile(file);
      // Start with the first sheet that has products in it (the shop's file has a draft sheet too).
      const first = Math.max(0, all.findIndex((t) => parseSheetRows(t.rows).products.length > 0));
      setTabs(all);
      setTabIndex(first);
      await check(all[first]);
    } catch (e) {
      fail(e instanceof Error ? e.message : "This file couldn't be read.");
    } finally {
      setBusy("");
    }
  }

  async function switchTab(i: number) {
    setTabIndex(i);
    setError("");
    setBusy("reading");
    await check(tabs[i]);
    setBusy("");
  }

  async function save() {
    if (!parsed) return;
    setBusy("saving");
    setError("");
    const res = await api<{ added: number; updated: number; newCategories: string[] }>("POST", "/api/admin/product-sheet", {
      products: parsed.products,
      apply: true,
    });
    setBusy("");
    if (!res.ok) return fail(res.error);
    setDone(res.data);
    toast.success(`Saved: ${res.data.added} added, ${res.data.updated} updated`, "sheet");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const count = (s: PlanItem["status"]) => plan?.items.filter((i) => i.status === s).length ?? 0;
  const toSave = count("new") + count("update");

  if (done) {
    return (
      <div className="space-y-4">
        <div className={`${ui.success} space-y-1`}>
          <p className="inline-flex items-center gap-2 font-semibold">
            <CheckIcon className="h-5 w-5 shrink-0" /> Done. {plural(done.added, "product", "products")} added, {plural(done.updated, "product", "products")} updated.
          </p>
          {done.newCategories.length > 0 && <p>New categories: {done.newCategories.join(", ")}.</p>}
          <p>It can take up to a minute to show on the live website. Add photos to new products from the Products page.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin" className={ui.btn}>
            Go to Products
          </Link>
          <button type="button" onClick={reset} className={ui.btn2}>
            Upload another file
          </button>
          <a href="/products" target="_blank" rel="noreferrer" className={ui.btn2}>
            See the website <ExternalIcon className="h-4 w-4" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className={`${ui.card} space-y-4`}>
        <div>
          <h2 className="text-lg font-semibold text-burgundy">1. Download your products sheet</h2>
          <p className={ui.hint}>
            In Google Sheets: <b>File → Download → Microsoft Excel (.xlsx)</b>. A CSV file works too.
          </p>
          <p className={ui.hint}>
            Columns it reads: <b>Title or Name</b> (needed), Category, Description, Metal, Sizes, Unit (inch, cm, kg, litre), Pieces per box, MOQ (pieces) and Color.{" "}
            <button type="button" onClick={downloadTemplate} className="font-semibold text-burgundy underline underline-offset-2">
              Download an empty sheet with these columns
            </button>
          </p>
          <p className={ui.hint}>
            You can also change the file from <b>Download Excel</b> on the Products page and upload it here. Keep the names the same: a changed name is
            added as a new product. Other columns, such as photos and stock, are not read; change those on the product&apos;s own page.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-burgundy">2. Choose the file</h2>
          <input ref={input} type="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={(e) => choose(e.target.files?.[0])} className="sr-only" id="sheet-file" />
          <label htmlFor="sheet-file" className={`${ui.btn} mt-3 w-full cursor-pointer sm:w-auto ${busy ? "pointer-events-none opacity-50" : ""}`}>
            {busy === "reading" ? "Reading the file…" : fileName ? "Choose a different file" : "Choose the file"}
          </label>
          {fileName && <p className={ui.hint}>File: {fileName}</p>}
        </div>

        {tabs.length > 1 && (
          <div>
            <label htmlFor="tab" className={ui.label}>
              Which sheet has the products?
            </label>
            <select id="tab" value={tabIndex} onChange={(e) => switchTab(Number(e.target.value))} className={ui.input} disabled={!!busy}>
              {tabs.map((t, i) => (
                <option key={t.name + i} value={i}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </section>

      {error && (
        <p className={ui.error}>
          {error}
        </p>
      )}

      {parsed && parsed.products.length === 0 && !error && (
        <p className={ui.error}>
          {parsed.problems[0] ?? "No products were found in this sheet."}
        </p>
      )}

      {plan && parsed && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-burgundy">3. Check and save</h2>
          <div className="flex flex-wrap gap-2 text-sm font-semibold">
            {(["new", "update", "same", "skip"] as const).map((s) =>
              count(s) ? (
                <span key={s} className={`rounded-full px-3 py-1 ${STATUS[s].badge}`}>
                  {count(s)} {STATUS[s].label.toLowerCase()}
                </span>
              ) : null,
            )}
          </div>

          {plan.newCategories.length > 0 && (
            <p className="rounded-xl border border-burgundy/15 bg-bone px-4 py-3 text-[15px] text-burgundy/80">
              New {plan.newCategories.length === 1 ? "category" : "categories"} will be added: <b>{plan.newCategories.join(", ")}</b>. Check the spelling: a
              category name that is spelled differently becomes a separate category.
            </p>
          )}

          {parsed.problems.length > 0 && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/15 px-4 py-3 text-[15px] text-amber-950">
              <p className="font-semibold">Please check {parsed.problems.length === 1 ? "this" : `these ${parsed.problems.length} things`} in the sheet:</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-5">
                {parsed.problems.slice(0, 30).map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
              {parsed.problems.length > 30 && <p className="mt-1">…and {parsed.problems.length - 30} more.</p>}
            </div>
          )}

          <ul className="overflow-hidden rounded-2xl border border-burgundy/15 bg-bone">
            {plan.items.slice(0, SHOW).map((i, n) => (
              <li key={n} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1.5 border-b border-burgundy/15 px-4 py-3 last:border-b-0">
                <div className="min-w-0 flex-1 basis-60">
                  <p className="font-semibold text-burgundy">{i.name}</p>
                  <p className="text-sm text-burgundy/70">
                    {[i.category || "No category", sizesText(i) && `Sizes: ${sizesText(i)}`, i.piecesPerBox ? `1 box = ${plural(i.piecesPerBox, "piece", "pieces")}` : "", i.moq ? `MOQ: ${plural(i.moq, "piece", "pieces")}` : "", i.color && `Color: ${i.color}`]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {i.status === "update" && <p className="text-sm text-sky-900">Changes: {i.changes.join(", ")}</p>}
                  {i.reason && <p className="text-sm text-amber-900">{i.reason}</p>}
                  {i.hidden && <p className="text-sm text-burgundy/70">This product is hidden on the website and stays hidden.</p>}
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS[i.status].badge}`}>{STATUS[i.status].label}</span>
              </li>
            ))}
          </ul>
          {plan.items.length > SHOW && <p className="text-sm text-burgundy/70">Showing the first {SHOW} of {plan.items.length} products.</p>}

          <div className="sticky bottom-0 -mx-4 border-t border-burgundy/15 bg-bone/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border">
            <button type="button" onClick={save} disabled={!toSave || !!busy} className={`${ui.btn} w-full`}>
              {busy === "saving"
                ? "Saving… please keep this page open"
                : toSave
                  ? `Save ${plural(toSave, "product", "products")} to the website`
                  : "Nothing to save: the website already matches this sheet"}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
