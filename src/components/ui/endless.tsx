"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import Image from "next/image";
import { cn } from "@/lib/utils";

export interface EndlessItem {
  src: string;
  alt: string;
}

export interface EndlessProps {
  items: EndlessItem[];
  /** Bold line centered in front of the corridor (used when `children` is omitted). */
  title?: string;
  /** Smaller muted line beneath the corridor. */
  caption?: string;
  /** Small decorative mark above the bottom caption. */
  icon?: ReactNode;
  /** Custom center content (e.g. hero heading + CTAs) rendered in front of the corridor. */
  children?: ReactNode;
  /** Seconds for one image to travel from the back of the corridor to the front. */
  duration?: number;
  /** `sizes` hint for next/image — keep in step with the width in PLANE_SIZE. */
  imageSizes?: string;
  className?: string;
}

const Z_FAR = -2400;
// Was 780 against a 1100px perspective (~3.4x magnification at the closest
// point) — that blew images up and dragged their x-offset outward with them,
// so one rail could balloon past the frame edge while the other sat small,
// reading as an off-centre empty gap instead of a symmetric corridor.
const Z_NEAR = 420;
const RANGE = Z_NEAR - Z_FAR;
const FADE_IN = 0.06;
const FADE_OUT = 0.04;

function opacityForProgress(progress: number) {
  if (progress < FADE_IN) return Math.max(0, progress / FADE_IN);
  if (progress > 1 - FADE_OUT) return Math.max(0, (1 - progress) / FADE_OUT);
  return 1;
}

const ANGLE = 24;

/**
 * Photo size, as a share of the corridor's own box. It is in CSS, not set by the script, so the photos have their
 * size before the script runs and never load into an empty box.
 *
 * Desktop: the photos grow with the screen width (no fixed px cap), so on wide monitors the corridor reaches the
 * edges instead of leaving empty bands at the sides. Height is capped by the hero's own height so they never get too
 * tall; on very wide screens they turn squarer rather than overflowing top and bottom.
 */
const PLANE_SIZE = "aspect-[3/4] w-[43%] max-w-[280px] md:max-h-[62%] md:w-[24%] md:max-w-none";

/** How far each rail sits from the centre. Uses the corridor's own box, so scrollbars don't shift it. */
function railOffset(root: HTMLElement) {
  const width = root.clientWidth || window.innerWidth;
  return width * (width < 768 ? 0.24 : 0.33);
}

/** A continuous 3D corridor of images drifting from the horizon toward the viewer, alternating left/right. */
export function Endless({
  items,
  title,
  caption,
  icon,
  children,
  duration = 16,
  imageSizes = "(max-width: 767px) 280px, 40vw",
  className,
}: EndlessProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const total = items.length;

  useEffect(() => {
    const root = rootRef.current;
    const world = worldRef.current;
    if (!root || !world || total === 0) return;

    // iOS WebKit flattens nested 3D transforms when an ancestor clips overflow.
    if (window.CSS?.supports?.("-webkit-touch-callout: none")) {
      root.style.overflow = "visible";
      root.style.clipPath = "inset(0)";
    }

    const planes = Array.from(world.querySelectorAll<HTMLElement>("[data-endless-plane]"));
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tweens: gsap.core.Tween[] = [];

    gsap.ticker.lagSmoothing(0);

    const applyLayout = () => {
      const offsetX = railOffset(root);
      planes.forEach((plane, index) => {
        const isLeft = index % 2 === 0;
        gsap.set(plane, {
          xPercent: -50,
          yPercent: -50,
          x: isLeft ? -offsetX : offsetX,
          y: 0,
          rotationY: isLeft ? ANGLE : -ANGLE,
          force3D: true,
        });
      });
    };

    applyLayout();

    // Even indices ride the left rail, odd the right — pair them so both sides move in sync.
    const pairs = Math.ceil(total / 2);
    planes.forEach((plane, index) => {
      const startProgress = Math.floor(index / 2) / pairs;

      gsap.set(plane, { z: Z_FAR + startProgress * RANGE });
      plane.style.opacity = String(opacityForProgress(startProgress));
      plane.style.zIndex = String(Math.round(startProgress * 1000));

      if (reduceMotion) return;

      const tween = gsap.fromTo(
        plane,
        { z: Z_FAR },
        {
          z: Z_NEAR,
          duration,
          ease: "none",
          repeat: -1,
          immediateRender: false,
          onUpdate() {
            const progress = this.progress();
            plane.style.opacity = String(opacityForProgress(progress));
            plane.style.zIndex = String(Math.round(progress * 1000));
          },
        },
      );

      tween.progress(startProgress);
      tweens.push(tween);
    });

    window.addEventListener("resize", applyLayout);

    return () => {
      window.removeEventListener("resize", applyLayout);
      tweens.forEach((tween) => tween.kill());
      gsap.killTweensOf(planes);
    };
  }, [items, total, duration]);

  return (
    <div
      ref={rootRef}
      className={cn("relative h-full w-full select-none overflow-hidden bg-burgundy", className)}
      style={{ perspective: "1100px" }}
    >
      <div
        ref={worldRef}
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ transformStyle: "preserve-3d" }}
      >
        {items.map((item, index) => (
          <div
            key={`${item.src}-${index}`}
            data-endless-plane
            // Hidden until the script puts each photo in its place; it then sets the opacity itself.
            className={cn("absolute left-1/2 top-1/2 origin-center overflow-hidden rounded-3xl bg-burgundy opacity-0 will-change-transform", PLANE_SIZE)}
            style={{ transformStyle: "preserve-3d", backfaceVisibility: "hidden" }}
          >
            <Image
              src={item.src}
              alt={item.alt}
              fill
              sizes={imageSizes}
              // At the top of the page and always in view, so there is nothing to gain from lazy loading.
              loading="eager"
              quality={80}
              // Photos from the CDN are already the right size, and drawings (SVG) need no resizing.
              unoptimized={item.src.startsWith("http") || item.src.endsWith(".svg")}
              className="object-cover"
            />
          </div>
        ))}
      </div>

      {children ? (
        <div className="pointer-events-none absolute inset-0 z-50 flex flex-col items-center justify-end px-4 pb-8 text-center sm:justify-center sm:pb-0">
          {children}
        </div>
      ) : (
        title && (
          <h1 className="pointer-events-none absolute left-1/2 top-1/2 z-50 w-max max-w-[85vw] -translate-x-1/2 -translate-y-1/2 text-center font-display text-2xl font-semibold leading-tight tracking-[0.04em] text-bone md:text-4xl lg:text-5xl">
            {title.split("\n").map((line, index) => (
              <span key={index} className="block">
                {line}
              </span>
            ))}
          </h1>
        )
      )}

      {(icon || caption) && (
        <div className="pointer-events-none absolute bottom-8 left-1/2 z-50 flex w-max max-w-[88vw] -translate-x-1/2 flex-col items-center gap-2 md:bottom-8">
          {icon}
          {caption && (
            <p className="text-center font-sans text-xs font-medium tracking-wide text-bone/70 sm:text-sm">
              {caption}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default Endless;
