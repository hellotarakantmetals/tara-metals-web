import Link from "next/link";

export default function Logo({ compact = false, id = "hdr" }: { compact?: boolean; id?: string }) {
  // Gradient ids must be unique per page — the logo renders in both header and footer.
  const m = `${id}-lg-m`;
  const f = `${id}-lg-f`;
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label="Tara Metals — home">
      {/* Mark: brass kadhai with a diya flame */}
      <svg viewBox="0 0 64 64" className="h-10 w-10 shrink-0" aria-hidden>
        <defs>
          <linearGradient id={m} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F1E3C2" />
            <stop offset=".4" stopColor="#D4B06C" />
            <stop offset=".75" stopColor="#A9823F" />
            <stop offset="1" stopColor="#5F4722" />
          </linearGradient>
          <radialGradient id={f} cx="50%" cy="70%" r="60%">
            <stop offset="0" stopColor="#FFF6D0" />
            <stop offset=".5" stopColor="#E3A94A" />
            <stop offset="1" stopColor="#A81F2A" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="29" fill="none" stroke={`url(#${m})`} strokeWidth="1.5" />
        <path d="M14 36 Q32 58 50 36 Z" fill={`url(#${m})`} />
        <ellipse cx="32" cy="36" rx="18" ry="3.4" fill="#5F4722" />
        <ellipse cx="32" cy="22" rx="3.6" ry="7.5" fill={`url(#${f})`} />
        <circle cx="32" cy="11" r="2" fill="#A81F2A" />
      </svg>
      {!compact && (
        <span className="leading-none">
          <span className="block font-display text-xl font-medium tracking-[0.08em] text-gold-sheen">Tara Metals</span>
          <span className="mt-1 block text-[10px] uppercase tracking-[0.3em] text-white/40">Brass · Copper · Kansa</span>
        </span>
      )}
    </Link>
  );
}
