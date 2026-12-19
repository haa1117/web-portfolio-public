"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { useMounted } from "@/hooks/useMounted";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => { const c = clamp01(t); return c * c * (3 - 2 * c); };

/**
 * Section wrapper that makes each section a stratum you pass through.
 * Coming in it rises from scale .93 / blur / transparent to sharp; going out it grows
 * toward the viewer (scale 1.1), blurs and fades. The effect lives on an INNER wrapper, so the
 * outer <section> keeps stable layout geometry (nav, anchors and useScroll targets measure it)
 * and sticky children keep working (transforms do not create a scroll container).
 */
export function Stratum({ id, className = "", children, exit = true }: { id: string; className?: string; children: ReactNode; exit?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const mounted = useMounted();
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ["start end", "start 38%"] });
  const { scrollYProgress: leave } = useScroll({ target: ref, offset: ["end 62%", "end start"] });

  const scale = useTransform([enter, leave], ([e, l]: number[]) => (0.93 + 0.07 * smooth(e)) * (exit ? 1 + 0.1 * smooth(l) : 1));
  const opacity = useTransform([enter, leave], ([e, l]: number[]) => Math.min(smooth(e / 0.7), exit ? 1 - smooth((l - 0.4) / 0.6) : 1));
  const filter = useTransform([enter, leave], ([e, l]: number[]) => {
    if (typeof window !== "undefined" && window.innerWidth < 768) return "none"; // blur is the expensive part: desktop only
    const b = 8 * (1 - smooth(e)) + (exit ? 6 * smooth(l) : 0);
    return b < 0.4 ? "none" : `blur(${b.toFixed(1)}px)`;
  });
  const transformOrigin = useTransform(leave, (l) => (exit && l > 0 ? "50% 100%" : "50% 0%"));
  const willChange = useTransform([enter, leave], ([e, l]: number[]) => (e < 1 || l > 0 ? "transform, opacity" : "auto"));

  const live = mounted && !reduce;
  return (
    <section id={id} ref={ref} className={`relative ${className}`}>
      <motion.div style={live ? { scale, opacity, filter, transformOrigin, willChange } : undefined}>{children}</motion.div>
    </section>
  );
}
