"use client";

import { useId, useState } from "react";
import { toast } from "@/lib/toast";
import { CheckIcon, CopyIcon, ImageIcon } from "./AdminIcons";
import { ui } from "./ui";

/**
 * Sizes that suit the website. Uploads are made smaller to 1800 px on the longest side (see shrink in client.ts), and
 * product photos show as a square cut from the middle everywhere except the full-screen zoom.
 */
const SHAPES = [
  { id: "square", name: "Square", ratio: "1:1", width: 1200, height: 1200, note: "Best choice. Nothing is cut off." },
  { id: "tall", name: "Tall", ratio: "2:3", width: 1200, height: 1800, note: "Top and bottom are cut off." },
  { id: "phone", name: "Extra tall", ratio: "9:16", width: 1080, height: 1920, note: "Top and bottom are cut off." },
  { id: "wide", name: "Wide", ratio: "16:9", width: 1920, height: 1080, note: "Left and right are cut off." },
] as const;

type Shape = (typeof SHAPES)[number];

const TIPS = [
  "Put the product in the centre, with empty space on all sides.",
  "Use a plain, dark brown background and a round wooden table.",
  "Show the whole product, in focus, in soft and warm light.",
  "One product per photo. No text, logo, price, hands or other items.",
  "Use a JPG or PNG. Big photos are made smaller automatically.",
];

const size = (s: Shape) => `${s.width} × ${s.height} px`;

function buildPrompt(shape: Shape, name: string, metal: string) {
  const product = name || "[type the product name here]";
  const material = metal && !name.toLowerCase().includes(metal.toLowerCase()) ? `, made of ${metal}` : "";
  return [
    `Professional product photo of: ${product}${material}.`,
    "Keep the product exactly as it is in the photo I attached: same shape, metal colour, pattern and number of pieces.",
    "Place it in the centre of a round, dark walnut wooden table, in front of a plain, deep warm-brown background.",
    "Show the whole product, seen slightly from above, filling about 60% of the picture, with empty space on all sides.",
    "Soft warm light from the left, gentle reflections on the metal, sharp focus, natural colours.",
    "No text, logo, watermark, hands, people or other objects.",
    `Aspect ratio ${shape.ratio}, ${size(shape)}.${shape.id === "square" ? "" : " Keep the whole product inside the middle square of the picture."}`,
  ].join("\n");
}

/** A small drawing of the photo's shape, with the part customers see marked in the middle. */
function ShapeDrawing({ shape }: { shape: Shape }) {
  const scale = 56 / Math.max(shape.width, shape.height);
  const visible = Math.min(shape.width, shape.height) * scale;
  return (
    <span className="flex h-14 w-14 shrink-0 items-center justify-center" aria-hidden>
      <span className="flex items-center justify-center rounded-[3px] bg-burgundy/15" style={{ width: shape.width * scale, height: shape.height * scale }}>
        <span className="flex items-center justify-center rounded-[3px] bg-burgundy" style={{ width: visible, height: visible }}>
          <span className="h-1/3 w-1/2 rounded-b-full bg-marigold" />
        </span>
      </span>
    </span>
  );
}

/** How to take (or make with an AI tool) a product photo that looks right on the website. */
export default function PhotoGuide({ name = "", metal = "", className = "" }: { name?: string; metal?: string; className?: string }) {
  const promptId = useId();
  const [shapeId, setShapeId] = useState<Shape["id"]>("square");
  const [copied, setCopied] = useState<"" | "yes" | "failed">("");
  const shape = SHAPES.find((s) => s.id === shapeId) ?? SHAPES[0];
  const prompt = buildPrompt(shape, name.trim(), metal.trim());

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied("yes");
      toast.success("Prompt copied. Paste it in your AI tool.", "copy");
      setTimeout(() => setCopied(""), 2500);
    } catch {
      setCopied("failed");
      toast.error("It couldn't be copied. Tap the text and copy it yourself.", "copy");
    }
  }

  return (
    <section className={`rounded-2xl border border-burgundy/15 bg-burgundy/[0.03] p-4 sm:p-5 ${className}`} aria-label="Photo guidelines">
      <h3 className="flex items-center gap-2 text-base font-semibold text-burgundy">
        <ImageIcon className="h-5 w-5 text-burgundy" /> Photo guidelines
      </h3>
      <p className="mt-1 text-sm text-burgundy/70">
        The website shows every product photo as a <b>square, cut from the middle</b>. Customers see the full photo only when they tap to zoom.
      </p>

      <ul className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(17rem,100%),1fr))] gap-2.5">
        {SHAPES.map((s) => (
          <li key={s.id} className={`flex items-center gap-3 rounded-xl border bg-bone p-3 ${s.id === "square" ? "border-burgundy/50" : "border-burgundy/15"}`}>
            <ShapeDrawing shape={s} />
            <span className="min-w-0 text-sm">
              <span className="block font-semibold text-burgundy">
                {s.name} <span className="whitespace-nowrap">({s.ratio})</span>
              </span>
              <span className="block whitespace-nowrap text-burgundy/80">{size(s)}</span>
              <span className="block text-xs text-burgundy/70">{s.note}</span>
            </span>
          </li>
        ))}
      </ul>

      <ul className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(26rem,100%),1fr))] gap-x-6 gap-y-1.5 text-sm text-burgundy/80">
        {TIPS.map((tip) => (
          <li key={tip} className="flex gap-2">
            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-burgundy" /> {tip}
          </li>
        ))}
      </ul>

      <details className="mt-4 rounded-xl border border-burgundy/15 bg-bone">
        <summary className="min-h-[44px] cursor-pointer px-4 py-3 text-[15px] font-semibold text-burgundy">Make the photo with an AI tool (ready prompt)</summary>
        <div className="space-y-3 border-t border-burgundy/15 p-4">
          <p className="text-sm text-burgundy/70">
            Take a clear photo of the real product, attach it in the AI tool and paste this text. Before you upload the result, check that it looks exactly like
            the product you sell.
          </p>
          <fieldset>
            <legend className="mb-1.5 text-sm font-semibold text-burgundy">Photo shape</legend>
            <div className="flex flex-wrap gap-2">
              {SHAPES.map((s) => (
                <label
                  key={s.id}
                  className={`inline-flex min-h-[40px] cursor-pointer items-center rounded-full px-3.5 text-sm font-semibold ring-1 focus-within:ring-2 focus-within:ring-burgundy ${
                    s.id === shapeId ? "bg-burgundy text-bone ring-burgundy" : "bg-bone text-burgundy/80 ring-burgundy/20"
                  }`}
                >
                  <input
                    type="radio"
                    name={`${promptId}-shape`}
                    checked={s.id === shapeId}
                    onChange={() => {
                      setShapeId(s.id);
                      setCopied("");
                    }}
                    className="sr-only"
                  />
                  {s.name} {s.ratio}
                </label>
              ))}
            </div>
          </fieldset>
          <label htmlFor={promptId} className="sr-only">
            Prompt text
          </label>
          <textarea id={promptId} readOnly value={prompt} rows={11} onFocus={(e) => e.target.select()} className={`${ui.input} !text-sm leading-relaxed`} />
          <button type="button" onClick={copy} className={ui.btn2}>
            {copied === "yes" ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />} {copied === "yes" ? "Copied" : "Copy prompt"}
          </button>
          <p className="text-sm text-burgundy/70" role="status">
            {copied === "failed" && "It couldn't be copied. Tap the text above and copy it yourself."}
          </p>
        </div>
      </details>
    </section>
  );
}
