import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="section">
      <div className="container max-w-xl text-center">
        <p className="eyebrow">Error 404</p>
        <h1 className="mt-4 text-5xl">This page has gone missing</h1>
        <p className="mt-5 text-white/65">The link may be old or mistyped. Browse our catalogue or reach out to our team.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/products" className="btn-gold">Browse Products</Link>
          <Link href="/contact" className="btn-outline">Contact Us</Link>
        </div>
      </div>
    </section>
  );
}
