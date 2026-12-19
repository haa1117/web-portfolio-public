"use client";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { SplitText } from "./motion/SplitText";

const ease = [0.22, 1, 0.36, 1] as const;

export function Reveal({
  children,
  delay = 0,
  y = 28,
  x = 0,
  className,
  once = false,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  className?: string;
  once?: boolean;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, x, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, x: 0, filter: "blur(0px)" }}
      viewport={{ once, margin: "-80px" }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Card entrance with depth: each card tips up out of perspective, a row cascading by column.
 * Transform + opacity only, so a long grid stays cheap.
 */
export function DepthIn({ children, index = 0, cols = 3, className }: { children: ReactNode; index?: number; cols?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      style={{ transformPerspective: 1100, transformOrigin: "50% 100%" }}
      initial={{ opacity: 0, y: 56, rotateX: 14, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      viewport={{ once: false, margin: "0px 0px -6% 0px" }}
      transition={{ duration: 0.9, delay: (index % cols) * 0.09, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Word-by-word masked reveal for headings (kept for call sites that only need a heading). */
export function SplitHeading({ text, className, gradientFrom }: { text: string; className?: string; gradientFrom?: number }) {
  return <SplitText as="h2" text={text} className={className} gradientFrom={gradientFrom} />;
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  gradientFrom,
  blurb,
}: {
  index: string;
  eyebrow: string;
  title: string;
  gradientFrom?: number;
  blurb?: string;
}) {
  return (
    <header className="mb-14 md:mb-20">
      <Reveal>
        <div className="mb-5 flex items-center gap-4 font-mono text-xs uppercase tracking-[0.28em] text-neon">
          <span className="text-white/40">{index}</span>
          <motion.span
            className="h-px w-16 origin-left bg-gradient-to-r from-neon to-transparent"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: false }}
            transition={{ duration: 1, ease }}
          />
          <span>{eyebrow}</span>
        </div>
      </Reveal>
      <SplitText
        as="h2"
        text={title}
        gradientFrom={gradientFrom}
        className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-5xl md:text-6xl"
      />
      {blurb && (
        <Reveal delay={0.2}>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/60 md:text-lg">{blurb}</p>
        </Reveal>
      )}
    </header>
  );
}
