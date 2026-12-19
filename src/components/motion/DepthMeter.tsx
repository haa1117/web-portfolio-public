"use client";
import { motion, useMotionValueEvent, useTransform } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { useBootDelay } from "@/hooks/useBootDelay";
import { DEPTH_MAX_M, depth } from "./depth";
import { layoutTop, scrollToId } from "./scroll";

/** Page order. `name` is the label shown in the HUD. */
const STRATA = [
  { id: "home", name: "Surface" },
  { id: "about", name: "About" },
  { id: "experience", name: "Experience" },
  { id: "featured", name: "Featured" },
  { id: "capabilities", name: "Capabilities" },
  { id: "products", name: "Products" },
  { id: "client-work", name: "Services" },
  { id: "websites", name: "Websites" },
  { id: "skills", name: "Skills" },
  { id: "education", name: "Education" },
  { id: "contact", name: "Contact" },
] as const;

const pad = (n: number) => String(Math.round(n)).padStart(4, "0");

/**
 * Side HUD: depth readout, current stratum, ticks per section and a progress line.
 * Below lg it collapses to a thin progress bar along the top edge.
 */
export function DepthMeter() {
  const delay = useBootDelay();
  const readout = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);
  const [ticks, setTicks] = useState<number[]>(() => STRATA.map((_, i) => i / (STRATA.length - 1)));
  const tops = useRef<number[]>([]);
  const activeRef = useRef(0);

  const measure = useCallback(() => {
    const limit = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const found = STRATA.map((s) => {
      const el = document.getElementById(s.id);
      return el ? layoutTop(el) : null;
    });
    tops.current = found.map((t) => (t === null ? Number.POSITIVE_INFINITY : t));
    const next = found.map((t, i) => (t === null ? i / (STRATA.length - 1) : Math.min(1, Math.max(0, t / limit))));
    setTicks((prev) => (prev.length === next.length && prev.every((v, i) => Math.abs(v - next[i]) < 0.002) ? prev : next));
  }, []);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    const t = window.setTimeout(measure, 1800);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); window.clearTimeout(t); };
  }, [measure]);

  useMotionValueEvent(depth.progress, "change", (p) => {
    if (readout.current) readout.current.textContent = pad(p * DEPTH_MAX_M);
    const line = depth.y.get() + window.innerHeight * 0.4;
    let cur = 0;
    for (let i = 0; i < tops.current.length; i++) if (tops.current[i] <= line) cur = i;
    if (p > 0.995) cur = STRATA.length - 1;
    if (cur !== activeRef.current) { activeRef.current = cur; setActive(cur); }
  });

  const fillScale = useTransform(depth.progress, (p) => p);
  const shown = delay !== null;

  return (
    <>
      {/* thin bar: the whole HUD on small screens, and the reduced-motion progress indicator everywhere */}
      <motion.div
        aria-hidden
        className="fixed inset-x-0 top-0 z-[120] h-[2px] origin-left bg-gradient-to-r from-neon via-violet to-magenta shadow-[0_0_14px_rgba(34,211,238,0.9)] lg:hidden"
        style={{ scaleX: fillScale }}
      />

      <motion.nav
        aria-label="Page depth"
        initial={{ opacity: 0, x: 16 }}
        animate={shown ? { opacity: 1, x: 0 } : { opacity: 0, x: 16 }}
        transition={{ delay: (delay ?? 0) + 0.5, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none fixed right-3 top-1/2 z-[100] hidden -translate-y-1/2 flex-col items-end gap-4 lg:flex min-[1600px]:right-8 min-[1600px]:flex-row min-[1600px]:items-stretch"
      >
        <div className="flex flex-col items-end justify-center text-right font-mono">
          <span className="text-[11px] uppercase tracking-[0.3em] text-white/40">Depth</span>
          <span className="mt-1 text-base tabular-nums leading-none text-white min-[1600px]:text-xl">
            <span ref={readout}>0000</span>
            <span className="ml-1 text-xs text-white/40">m</span>
          </span>
          <span className="mt-3 hidden items-center gap-2 text-[0.6875rem] uppercase tracking-[0.2em] text-lime min-[1600px]:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-lime shadow-[0_0_8px_#a3e635]" />
            {STRATA[active].name}
          </span>
        </div>

        <div className="relative h-[52vh] max-h-[34rem] w-3">
          <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/12" />
          <motion.div
            className="absolute inset-y-0 left-1/2 w-px origin-top -translate-x-1/2 bg-gradient-to-b from-neon via-violet to-lime shadow-[0_0_10px_rgba(34,211,238,0.7)]"
            style={{ scaleY: fillScale }}
          />
          {STRATA.map((s, i) => (
            <button
              key={s.id}
              onClick={() => scrollToId(s.id)}
              aria-label={`Go to ${s.name}`}
              aria-current={i === active ? "true" : undefined}
              className="group pointer-events-auto absolute left-1/2 flex h-3 w-5 -translate-x-1/2 pointer-coarse:pointer-events-none -translate-y-1/2 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
              style={{ top: `${ticks[i] * 100}%` }}
            >
              <span className={`block h-px transition-all duration-300 ${i === active ? "w-3 bg-lime" : "w-1.5 bg-white/35 group-hover:w-3 group-hover:bg-white/80"}`} />
            </button>
          ))}
        </div>
      </motion.nav>
    </>
  );
}
