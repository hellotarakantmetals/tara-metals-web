import Image from "next/image";
import type { RealPhoto } from "@/lib/real-photos";

/**
 * Flat, looping photo strip — a simpler, GPU-safe alternative to a sliced/
 * curved 3D carousel. Duplicating the list once lets a plain -50% transform
 * loop seamlessly.
 */
export default function HeroImageMarquee({ images }: { images: RealPhoto[] }) {
  const loop = [...images, ...images];
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-canvas-alt to-transparent sm:w-28" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-canvas-alt to-transparent sm:w-28" />
      <div className="flex w-max animate-marquee gap-4 py-2">
        {loop.map((img, i) => (
          <div
            key={`${img.src}-${i}`}
            className="relative aspect-square w-56 shrink-0 overflow-hidden rounded-2xl border border-fg/10 sm:w-64 lg:w-72"
          >
            <Image
              src={img.src}
              alt={img.alt}
              fill
              sizes="(max-width: 640px) 224px, (max-width: 1024px) 256px, 288px"
              className="object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
