"use client";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

/**
 * Number that counts up while it is on screen. Writes straight into the text node (no React
 * re-render per frame); SSR and reduced motion show the final value.
 */
export function Counter({ to, suffix = "", duration = 2.2, className }: { to: number; suffix?: string; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: false, margin: "0px 0px -60px 0px" });

  useEffect(() => {
    const node = ref.current?.firstChild;
    if (!node) return;
    if (reduce) { node.nodeValue = `${to}${suffix}`; return; }
    if (!inView) { node.nodeValue = `0${suffix}`; return; } // reset, so the count replays on every pass
    const c = animate(0, to, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => { node.nodeValue = `${Math.round(v)}${suffix}`; } });
    return () => c.stop();
  }, [inView, reduce, to, suffix, duration]);

  return <span ref={ref} className={className}>{`${to}${suffix}`}</span>;
}
