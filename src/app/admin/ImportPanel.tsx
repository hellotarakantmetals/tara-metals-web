"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/lib/toast";
import { loginExpired } from "./client";
import { ui } from "./ui";

type Progress = { total: number; copied: number; failed: number; more: boolean; done: boolean; problems: string[] };

/** First-time setup: copies the products that are on the website today into the admin. */
export default function ImportPanel() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [error, setError] = useState("");

  async function start() {
    setBusy(true);
    setError("");
    toast.info("Copying your products. Please keep this page open.", "import");
    try {
      // Large jobs run in rounds because hosting stops a single request after about a minute.
      for (let round = 0; round < 40; round++) {
        const res = await fetch("/api/admin/import", { method: "POST" });
        if (res.status === 401) {
          loginExpired();
          return;
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "The copy stopped. Please try again.");
        setProgress(data);
        if (data.done) {
          toast.success("All products are copied", "import");
          router.refresh();
          return;
        }
        if (!data.more) {
          // Stopped because something failed.
          toast.error("Some items could not be copied. Please try again.", "import");
          break;
        }
      }
    } catch (e) {
      const text = e instanceof Error ? e.message : "The copy stopped. Please try again.";
      setError(text);
      toast.error(text, "import");
    }
    setBusy(false);
  }

  const percent = progress ? Math.round((progress.copied / progress.total) * 100) : 0;

  return (
    <div className={ui.card}>
      <h1 className="text-2xl">First, copy your products here</h1>
      <p className="mt-2 text-[15px]">
        Your website&apos;s current products, photos, gallery and FAQs need to be copied into this admin once. After that you can change
        anything from here. It takes a few minutes. Please keep this page open.
      </p>
      <p className="mt-2 text-[15px] text-burgundy/70">Nothing on your website changes until the copy finishes.</p>

      {progress && (
        <div className="mt-4" aria-live="polite">
          <div className="h-3 overflow-hidden rounded-full bg-burgundy/10">
            <div className="h-full rounded-full bg-burgundy transition-all" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-2 text-sm">
            {progress.copied} of {progress.total} copied
          </p>
        </div>
      )}
      {progress && progress.problems.length > 0 && (
        <ul className={`${ui.error} mt-3 list-disc space-y-1 pl-8 text-sm`}>
          {progress.problems.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
      )}
      {error && <p className={`${ui.error} mt-3`}>{error}</p>}

      <button type="button" onClick={start} disabled={busy} className={`${ui.btn} mt-5`}>
        {busy ? "Copying…" : progress && !progress.done ? "Try again" : "Copy my products"}
      </button>
    </div>
  );
}
