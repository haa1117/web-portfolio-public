"use client";
import { useScroll, type MotionValue } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

export type DiveMode = "pin" | "flow";

/**
 * "pin": a tall track with a sticky one-screen stage (desktop, tall enough, motion allowed).
 * "flow": ordinary stacked layout (phones, short or narrow windows, reduced motion).
 * null until the client knows, so SSR never guesses.
 */
export function useDiveMode(): DiveMode | null {
  const [mode, setMode] = useState<DiveMode | null>(null);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const decide = () => setMode(!reduce.matches && window.innerWidth >= 1024 && window.innerHeight >= 660 ? "pin" : "flow");
    decide();
    let t = 0;
    const onResize = () => { window.clearTimeout(t); t = window.setTimeout(decide, 150); };
    window.addEventListener("resize", onResize);
    reduce.addEventListener("change", decide);
    return () => { window.clearTimeout(t); window.removeEventListener("resize", onResize); reduce.removeEventListener("change", decide); };
  }, []);
  return mode;
}

/**
 * Pinned scene. In "pin" mode the section is `trackSvh` tall and its stage sticks to the viewport
 * while progress runs 0 -> 1; in "flow" mode progress is the plain 0 -> 1 of the section leaving the screen.
 * Children receive that progress MotionValue.
 */
export function PinnedDive({
  id,
  mode,
  trackSvh = 210,
  className = "",
  stageClassName = "",
  onMouseMove,
  children,
}: {
  id: string;
  mode: DiveMode;
  trackSvh?: number;
  className?: string;
  stageClassName?: string;
  onMouseMove?: (e: React.MouseEvent) => void;
  children: (progress: MotionValue<number>) => ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: pinned } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const { scrollYProgress: free } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const progress = mode === "pin" ? pinned : free;

  if (mode === "pin") {
    return (
      <section id={id} ref={ref} className={`relative ${className}`} style={{ height: `${trackSvh}svh`, marginBottom: "-100svh" }} onMouseMove={onMouseMove}>
        {/* the next section overlaps the released stage (marginBottom), so there is no dead scroll after the pin ends */}
        {/* overflow-clip (not hidden): clipping without making a scroll container */}
        <div className={`sticky top-0 h-svh overflow-clip ${stageClassName}`}>{children(progress)}</div>
      </section>
    );
  }
  return (
    <section id={id} ref={ref} className={`relative overflow-clip ${className}`} onMouseMove={onMouseMove}>
      {children(progress)}
    </section>
  );
}
