"use client";

import { useState } from "react";
import { categories } from "@/lib/catalog";
import { site } from "@/lib/site";
import { MailIcon } from "./Icons";

const buyerTypes = ["Individual shopper", "Retailer / shop", "Corporate gifting", "Temple / trust", "Hotel / restaurant / caterer", "Event / wedding planner", "Other"];

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", business: "", city: "", buyer: buyerTypes[0], interest: categories[0]?.name ?? "", quantity: "", message: "" });
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      setError("Please add your name and message.");
      return;
    }
    setError("");
    const details: string[] = [`Name: ${form.name.trim()}`];
    if (form.business.trim()) details.push(`Business: ${form.business.trim()}`);
    if (form.city.trim()) details.push(`City: ${form.city.trim()}`);
    details.push(`Buyer type: ${form.buyer}`, `Interested in: ${form.interest}`);
    if (form.quantity.trim()) details.push(`Approx. quantity: ${form.quantity.trim()}`);
    const body = ["Hello Tara Metals,", "", ...details, "", form.message.trim()].join("\n");
    const subject = encodeURIComponent(`Store Enquiry — ${form.interest}`);
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  const field = "mt-2 w-full rounded-xl border border-ink-500 bg-ink-800 px-4 py-3 text-base text-white placeholder:text-white/30 focus:border-gold focus:outline-none";
  const label = "block text-sm text-white/70";

  return (
    <form onSubmit={submit} className="card space-y-5 p-6 md:p-8" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className={label}>Your name *<input required autoComplete="name" value={form.name} onChange={set("name")} className={field} placeholder="Full name" /></label>
        <label className={label}>Business name (optional)<input autoComplete="organization" value={form.business} onChange={set("business")} className={field} placeholder="Shop / company" /></label>
        <label className={label}>City<input autoComplete="address-level2" value={form.city} onChange={set("city")} className={field} placeholder="e.g. Pune" /></label>
        <label className={label}>You are a
          <select value={form.buyer} onChange={set("buyer")} className={field}>{buyerTypes.map((b) => <option key={b}>{b}</option>)}</select>
        </label>
        <label className={label}>Interested in
          <select value={form.interest} onChange={set("interest")} className={field}>
            {categories.map((c) => <option key={c.slug}>{c.name}</option>)}
            <option>Corporate / festive gift sets</option>
            <option>Order support</option>
          </select>
        </label>
        <label className={label}>Approx. quantity (optional)<input value={form.quantity} onChange={set("quantity")} className={field} placeholder="e.g. 10 pcs" /></label>
      </div>
      <label className={label}>How can we help? *
        <textarea required rows={4} value={form.message} onChange={set("message")} className={field} placeholder="Products, sizes, order ID, delivery date…" />
      </label>
      {error && <p role="alert" className="text-sm text-kumkum-400">{error}</p>}
      {sent && <p role="status" className="text-sm text-gold">Opening your email client addressed to {site.email}.</p>}
      <button type="submit" className="btn-red w-full sm:w-auto">
        <MailIcon className="h-4 w-4" /> Send Email Enquiry
      </button>
      <p className="text-xs text-white/45">Opens your email client with your details pre-filled. We don&apos;t store form data on this website.</p>
    </form>
  );
}
