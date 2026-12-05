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
  /** `sizes` hint for next/image — keep in step with the plane width computed in getLayout(). */
  imageSizes?: string;
  className?: string;
}

const Z_FAR = -2400;
// Was 780 against a 1100px perspective (~3.4x magnification at the closest
// point) — that blew images up and dragged their x-offset outward with them,
// so one rail could balloon past the frame edge while the other sat small,
// reading as an off-centre black gap instead of a symmetric corridor.
const Z_NEAR = 420;
const RANGE = Z_NEAR - Z_FAR;
const FADE_IN = 0.06;
const FADE_OUT = 0.04;

function opacityForProgress(progress: number) {
  if (progress < FADE_IN) return Math.max(0, progress / FADE_IN);
  if (progress > 1 - FADE_OUT) return Math.max(0, (1 - progress) / FADE_OUT);
  return 1;
}

/** Sized off the corridor's own box, not window.innerWidth, so it stays correct
 * regardless of scrollbars or where the corridor sits on the page. */
function getLayout(root: HTMLElement) {
  const width = root.clientWidth || window.innerWidth;
  const planeW = width < 768 ? Math.min(width * 0.43, 280) : Math.min(width * 0.24, 360);
  return {
    planeW,
    planeH: planeW * (4 / 3),
    offsetX: width * 0.24,
    angle: 24,
  };
}

/** A continuous 3D corridor of images drifting from the horizon toward the viewer, alternating left/right. */
export function Endless({
  items,
  title,
  caption,
  icon,
  children,
  duration = 16,
  imageSizes = "(max-width: 767px) 280px, 440px",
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
      const { planeW, planeH, offsetX, angle } = getLayout(root);
      planes.forEach((plane, index) => {
        const isLeft = index % 2 === 0;
        plane.style.width = `${planeW}px`;
        plane.style.height = `${planeH}px`;
        gsap.set(plane, {
          xPercent: -50,
          yPercent: -50,
          x: isLeft ? -offsetX : offsetX,
          y: 0,
          rotationY: isLeft ? angle : -angle,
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
      className={cn("relative h-full w-full select-none overflow-hidden bg-ink", className)}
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
            className="absolute left-1/2 top-1/2 origin-center overflow-hidden bg-ink will-change-transform"
            style={{ transformStyle: "preserve-3d", backfaceVisibility: "hidden" }}
          >
            <Image
              src={item.src}
              alt={item.alt}
              fill
              sizes={imageSizes}
              quality={80}
              unoptimized={item.src.startsWith("http")}
              className="object-cover"
            />
          </div>
        ))}
      </div>

      {/* Soft center radial fade to keep headline legible without hiding the inner corridor */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(ellipse_40%_54%_at_50%_48%,rgba(13,11,8,0.88)_0%,rgba(13,11,8,0.45)_55%,rgba(13,11,8,0)_100%)]"
      />

      {children ? (
        <div className="pointer-events-none absolute inset-0 z-50 flex flex-col items-center justify-center px-4 text-center">
          {children}
        </div>
      ) : (
        title && (
          <h1 className="pointer-events-none absolute left-1/2 top-1/2 z-50 w-max max-w-[85vw] -translate-x-1/2 -translate-y-1/2 text-center font-display text-2xl font-semibold leading-tight tracking-[0.04em] text-white md:text-4xl lg:text-5xl">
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
            <p className="text-center font-sans text-xs font-medium tracking-wide text-white/60 sm:text-sm">
              {caption}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default Endless;
