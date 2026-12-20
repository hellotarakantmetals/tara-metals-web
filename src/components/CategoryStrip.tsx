import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * One row of category bubbles that scrolls sideways when it doesn't fit
 * (client's request: single line, scrollable, on every screen size).
 * The inner row is `w-max mx-auto`, so it is centred when it fits and starts
 * at the left edge, fully reachable, when it overflows. Touch screens swipe
 * with the scrollbar hidden; mouse users get a thin scrollbar (see
 * `.category-strip` in globals.css).
 */
export default function CategoryStrip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("category-strip -mx-5 overflow-x-auto px-5 pb-3 pt-1 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 2xl:-mx-12 2xl:px-12", className)}>
      <div role="tablist" aria-label="Product categories" className="mx-auto flex w-max items-start gap-x-3">
        {children}
      </div>
    </div>
  );
}
