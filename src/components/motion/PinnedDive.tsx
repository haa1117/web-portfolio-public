"use client";
import { motion, motionValue, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

export type DiveMode = "pin" | "flow";

/** True while a text field has focus, i.e. the on-screen keyboard may be open and is shrinking the viewport. */
export function isTyping() {
  const a = document.activeElement as HTMLElement | null;
  return !!a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA" || a.tagName === "SELECT" || a.isContentEditable);
}

/**
 * "pin": a tall track with a sticky one-screen stage (desktop, tall enough, motion allowed).
 * "flow": ordinary stacked layout (phones, short or narrow windows, reduced motion).
 * null until the client knows, so SSR never guesses. The decision is frozen while a field is focused: an
 * on-screen keyboard shrinks the viewport, and flipping layouts then would collapse the tracks above the form.
 */
export function useDiveMode(): DiveMode | null {
  const [mode, setMode] = useState<DiveMode | null>(null);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const decide = () => { if (!isTyping()) setMode(!reduce.matches && window.innerWidth >= 1024 && window.innerHeight >= 660 ? "pin" : "flow"); };
    decide();
    let t = 0;
    const onResize = () => { window.clearTimeout(t); t = window.setTimeout(decide, 150); };
    const onBlur = () => { window.clearTimeout(t); t = window.setTimeout(decide, 400); };
    window.addEventListener("resize", onResize);
    window.addEventListener("focusout", onBlur);
    reduce.addEventListener("change", decide);
    return () => { window.clearTimeout(t); window.removeEventListener("resize", onResize); window.removeEventListener("focusout", onBlur); reduce.removeEventListener("change", decide); };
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
      <section id={id} ref={ref} className={`relative ${className}`} style={{ height: `${trackSvh}svh`, marginBottom: "-45svh" }} onMouseMove={onMouseMove}>
        {/* the next section overlaps the tail of the released stage (marginBottom), so there is little dead scroll after the pin ends */}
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

/* ------------------------------------------------------------------ */
/* Card stack: sticky cards that travel in z. Each new card comes forward over the previous,
   which recedes (scale + dim). Same API shape for any list of tall case studies.            */
/* ------------------------------------------------------------------ */

const sm = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };

/** true when the viewport can hold sticky stacking: >=768 wide, >=560 tall, motion allowed */
export function useStackEnabled() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const decide = () => { if (!isTyping()) setOn(!reduce.matches && window.innerWidth >= 768 && window.innerHeight >= 560); };
    decide();
    let t = 0;
    const onBlur = () => { window.clearTimeout(t); t = window.setTimeout(decide, 400); };
    window.addEventListener("resize", decide);
    window.addEventListener("focusout", onBlur);
    reduce.addEventListener("change", decide);
    return () => { window.clearTimeout(t); window.removeEventListener("resize", decide); window.removeEventListener("focusout", onBlur); reduce.removeEventListener("change", decide); };
  }, []);
  return on;
}

/** One arrival MotionValue per card, so card i can read how far card i+1 has come forward. */
export function useStackArrivals(n: number) {
  const ref = useRef<MotionValue<number>[] | null>(null);
  if (!ref.current) ref.current = Array.from({ length: n }, () => motionValue(0));
  return ref.current;
}

export function StackCard({
  id,
  index,
  arrivals,
  enabled,
  radius = "28px",
  className = "",
  children,
}: {
  id: string;
  index: number;
  arrivals: MotionValue<number>[];
  enabled: boolean;
  radius?: string;
  className?: string;
  children: ReactNode;
}) {
  const anchor = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(96);
  const none = useRef<MotionValue<number> | null>(null);
  if (!none.current) none.current = motionValue(0);
  const next = arrivals[index + 1] ?? none.current;

  // the anchor never moves (not sticky), so progress is measured on it
  const { scrollYProgress: arrival } = useScroll({ target: anchor, offset: ["start 98%", "start 30%"] });
  useMotionValueEvent(arrival, "change", (v) => arrivals[index].set(v));

  // a card taller than the viewport sticks once its bottom is in view
  useEffect(() => {
    if (!enabled || !card.current) return;
    const el = card.current;
    const measure = () => setTop(Math.round(Math.min(96, window.innerHeight - el.offsetHeight - 24)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, [enabled]);

  const scale = useTransform([arrival, next], ([a, r]: number[]) => (0.92 + 0.08 * sm(a)) * (1 - 0.06 * sm(r)));
  const rotateX = useTransform(arrival, (a) => (1 - sm(a)) * 9);
  const opacity = useTransform(arrival, (a) => 0.25 + 0.75 * sm(a / 0.6));
  const dim = useTransform(next, (r) => 0.62 * sm(r));

  return (
    <>
      <div ref={anchor} id={id} aria-hidden className="h-0" />
      <motion.div
        ref={card}
        className={`relative mb-8 md:mb-12 ${enabled ? "sticky" : ""} ${className}`}
        style={enabled ? { top, scale, rotateX, opacity, transformPerspective: 1300, transformOrigin: "50% 0%" } : undefined}
      >
        {children}
        {enabled && <motion.div aria-hidden className="pointer-events-none absolute inset-0 bg-void" style={{ opacity: dim, borderRadius: radius }} />}
      </motion.div>
    </>
  );
}
