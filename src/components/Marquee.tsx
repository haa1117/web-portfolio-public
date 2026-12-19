"use client";
import { motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useEffect, useRef } from "react";
import { depth } from "./motion/depth";

const ITEMS = [
  "Flutter", "SwiftUI", "tvOS", "Android TV", "React", "Next.js", "TypeScript", "Tailwind CSS", "Framer Motion",
  "Node.js", "FastAPI", "Django", "PostgreSQL", "MongoDB", "Supabase", "Firebase", "Cloudflare", "Docker",
  "Kafka", "Apache Spark", "scikit-learn", "RAG", "Whisper", "spaCy", "Streamlit",
];

/** Ticker whose speed and skew follow scroll velocity: it surges and leans with the page, and runs backwards when you scroll up. */
export function Marquee({ reverse = false }: { reverse?: boolean }) {
  const row = [...ITEMS, ...ITEMS];
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const visible = useInView(wrap, { margin: "100px" });
  const x = useMotionValue(0);
  const skew = useSpring(useMotionValue(0), { stiffness: 120, damping: 18 });
  const half = useRef(0);

  useEffect(() => {
    const measure = () => { half.current = (track.current?.scrollWidth ?? 0) / 2; };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  useAnimationFrame((_, delta) => {
    if (reduce || !visible || !half.current) return;
    const v = depth.velocity.get();
    const dir = reverse ? 1 : -1;
    const px = (dir * 55 - v * 0.09) * (delta / 1000);
    let next = x.get() + px;
    if (next <= -half.current) next += half.current;
    if (next > 0) next -= half.current;
    x.set(next);
    skew.set(Math.max(-8, Math.min(8, v / -260)));
  });

  return (
    <div ref={wrap} className="mask-fade-x relative overflow-hidden border-y border-white/[0.07] bg-white/[0.015] py-5">
      <motion.div ref={track} className="flex w-max gap-12 whitespace-nowrap" style={{ x, skewX: skew }}>
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-12 font-display text-xl font-semibold uppercase tracking-wide text-white/25 transition hover:text-white md:text-2xl">
            {t}
            <span className="h-1.5 w-1.5 rotate-45 bg-neon/70" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}
