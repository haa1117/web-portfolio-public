"use client";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { Fragment, useRef } from "react";

type Tag = "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div";

export type SplitTextProps = {
  text: string;
  as?: Tag;
  className?: string;
  /** reveal unit: whole words (default) or single characters (short display type only) */
  by?: "words" | "chars";
  delay?: number;
  /** seconds between units. The whole sequence is capped at ~0.6s so long titles never drag */
  stagger?: number;
  /** word index from which the text uses the animated gradient (words mode only) */
  gradientFrom?: number;
  /** scroll-scrubbed instead of time-based: units resolve as the element travels up the viewport */
  scrub?: boolean;
  once?: boolean;
};

const EXPO = [0.16, 1, 0.3, 1] as const;
// descender-safe mask: padding is cancelled by the negative margin so line height does not change
const MASK = "inline-block overflow-clip align-bottom pb-[0.16em] -mb-[0.16em] pt-[0.05em] -mt-[0.05em]";

function ScrubUnit({ progress, i, n, className = "", children }: { progress: MotionValue<number>; i: number; n: number; className?: string; children: string }) {
  const start = (i / n) * 0.55;
  const end = start + 0.45;
  const y = useTransform(progress, [start, end], ["112%", "0%"]);
  const opacity = useTransform(progress, [start, end], [0, 1]);
  return (
    <span className={MASK}>
      <motion.span className={`inline-block ${className}`} style={{ y, opacity, transformOrigin: "0% 100%" }}>
        {children}
      </motion.span>
    </span>
  );
}

function units(text: string, by: "words" | "chars") {
  const words = text.split(" ");
  if (by === "words") return words.map((w, wi) => ({ word: w, chars: null as string[] | null, wi }));
  return words.map((w, wi) => ({ word: w, chars: Array.from(w), wi }));
}

function Scrub({ text, as = "h2", className, by = "words" }: SplitTextProps) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 92%", "start 50%"] });
  const list = units(text, by);
  const n = by === "chars" ? Array.from(text.replace(/ /g, "")).length : list.length;
  let k = 0;
  const Tag = motion[as] as typeof motion.h2;
  return (
    <Tag ref={ref as never} className={`${className ?? ""} relative`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {list.map((u) => (
          <Fragment key={u.wi}>
            <span className="inline-block whitespace-nowrap">
              {u.chars
                ? u.chars.map((c, ci) => <ScrubUnit key={ci} progress={scrollYProgress} i={k++} n={n}>{c}</ScrubUnit>)
                : <ScrubUnit progress={scrollYProgress} i={k++} n={n}>{u.word}</ScrubUnit>}
            </span>
            {u.wi < list.length - 1 ? " " : ""}
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}

function Timed({ text, as = "h2", className, by = "words", delay = 0, stagger, gradientFrom, once = false }: SplitTextProps) {
  const list = units(text, by);
  const total = by === "chars" ? Array.from(text.replace(/ /g, "")).length : list.length;
  const step = Math.min(stagger ?? (by === "chars" ? 0.03 : 0.07), 0.6 / Math.max(1, total));
  const Tag = motion[as] as typeof motion.h2;
  let k = 0;
  const unit = (content: string, grad: boolean) => {
    const i = k++;
    return (
      <span key={i} className={MASK}>
        <motion.span
          className={`inline-block ${grad ? "text-gradient-anim" : ""}`}
          style={{ transformOrigin: "0% 100%" }}
          variants={{
            hidden: { y: "112%", rotate: 5, opacity: 0 },
            show: { y: 0, rotate: 0, opacity: 1, transition: { duration: 0.95, delay: delay + i * step, ease: EXPO } },
          }}
        >
          {content}
        </motion.span>
      </span>
    );
  };
  return (
    <Tag className={className} initial="hidden" whileInView="show" viewport={{ once, margin: "0px 0px -12% 0px" }}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {list.map((u) => (
          <Fragment key={u.wi}>
            <span className="inline-block whitespace-nowrap">
              {u.chars ? u.chars.map((c) => unit(c, false)) : unit(u.word, gradientFrom !== undefined && u.wi >= gradientFrom)}
            </span>
            {u.wi < list.length - 1 ? " " : ""}
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}

/**
 * Kinetic headline. Splits into overflow-masked words (or characters) that rise with a stagger.
 * Real text lives in an sr-only span; the animated copy is aria-hidden.
 */
export function SplitText(props: SplitTextProps) {
  return props.scrub ? <Scrub {...props} /> : <Timed {...props} />;
}
