"use client";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowDown, ArrowUpRight, Briefcase, Download, Sparkles } from "lucide-react";
import Image from "next/image";
import { Q, remWidthFrom640 } from "@/lib/media";
import { useEffect, useRef } from "react";
import { site } from "@/lib/site";
import { projects, stats } from "@/lib/data";
import { useBootDelay } from "@/hooks/useBootDelay";
import { useScramble } from "@/hooks/useScramble";
import { useTyped } from "@/hooks/useTyped";
import { Magnetic } from "./Magnetic";
import { Counter } from "./motion/Counter";
import { PinnedDive, useDiveMode, type DiveMode } from "./motion/PinnedDive";
import { scrollToId } from "./motion/scroll";
import { SocialIcons } from "./SocialLinks";

const ease = [0.22, 1, 0.36, 1] as const;

const ORBIT = ["Flutter", "React", "Swift", "Python", "Next.js", "TypeScript", "FastAPI", "Docker"];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** 0 -> 1 as v travels a -> b, eased */
const span = (v: number, a: number, b: number) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const bell = (t: number) => Math.sin(Math.PI * clamp01(t));

/** Gradient mesh behind the hero: drifting colour fields plus one slow conic sweep. */
function Mesh({ p, pin }: { p: MotionValue<number>; pin: boolean }) {
  const scale = useTransform(p, (v) => (pin ? 1 + 0.55 * span(v, 0, 0.62) : 1));
  const opacity = useTransform(p, (v) => (pin ? 1 - 0.8 * span(v, 0.1, 0.7) : 1));
  return (
    <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ scale, opacity }}>
      <div className="absolute -right-[8%] top-[6%] h-[78vmin] w-[78vmin] animate-aurora rounded-full bg-[radial-gradient(closest-side,rgba(139,92,246,0.3),transparent)]" />
      <div className="absolute -left-[6%] bottom-[4%] h-[68vmin] w-[68vmin] animate-aurora rounded-full bg-[radial-gradient(closest-side,rgba(34,211,238,0.18),transparent)] [animation-delay:-7s] [animation-direction:alternate-reverse]" />
      <div className="absolute bottom-[8%] right-[22%] h-[46vmin] w-[46vmin] animate-aurora rounded-full bg-[radial-gradient(closest-side,rgba(163,230,53,0.09),transparent)] [animation-delay:-12s]" />
      <div className="absolute right-[2%] top-1/2 aspect-square h-[78vmin] -translate-y-1/2 animate-spin-slow rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgba(34,211,238,0.16)_70deg,transparent_140deg,rgba(139,92,246,0.18)_230deg,transparent_300deg)] opacity-70 [mask-image:radial-gradient(closest-side,#000_40%,transparent)] [animation-duration:70s] max-lg:hidden" />
    </motion.div>
  );
}

/** Portal rings that fly past the viewer as the hero is dived through (pinned mode only). */
function Rings({ p }: { p: MotionValue<number> }) {
  const colors = ["border-neon/30", "border-violet/30", "border-lime/25"];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
      {colors.map((c, i) => <Ring key={c} p={p} i={i} c={c} />)}
    </div>
  );
}
function Ring({ p, i, c }: { p: MotionValue<number>; i: number; c: string }) {
  const a = 0.04 + i * 0.08;
  const scale = useTransform(p, (v) => 0.2 + 3.8 * span(v, a, 0.78));
  const opacity = useTransform(p, (v) => 0.75 * bell(span(v, a, 0.78)));
  return <motion.div className={`absolute h-[52vmin] w-[52vmin] rounded-full border ${c}`} style={{ scale, opacity }} />;
}

/** Chapter card shown in the tunnel between the hero and About. */
function Chapter({ p }: { p: MotionValue<number> }) {
  const opacity = useTransform(p, (v) => span(v, 0.42, 0.68) * (1 - span(v, 0.86, 1)));
  const scale = useTransform(p, (v) => 0.78 + 0.45 * span(v, 0.42, 1));
  return (
    <motion.div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center" style={{ opacity, scale }}>
      <span className="font-mono text-xs uppercase tracking-[0.5em] text-lime">01 / Descending</span>
      <span className="mt-3 font-display text-[clamp(4rem,15vw,13rem)] font-black leading-none tracking-[-0.05em] text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.6)]">About</span>
    </motion.div>
  );
}

function HeroScene({ delay, pin, p, mx, my }: { delay: number; pin: boolean; p: MotionValue<number>; mx: MotionValue<number>; my: MotionValue<number> }) {
  const first = useScramble("Hassan", { delay: delay * 1000 + 100 });
  const last = useScramble("Ali Alvi", { delay: delay * 1000 + 450 });
  const role = useTyped(site.roles);

  // pinned mode keeps the whole composition inside one screen: measure it and shrink to fit if needed
  const content = useRef<HTMLDivElement>(null);
  const fit = useMotionValue(1);
  useEffect(() => {
    if (!pin || !content.current) return;
    const el = content.current;
    const measure = () => fit.set(Math.min(1, Math.max(0.68, (window.innerHeight - 120) / el.offsetHeight)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, [pin, fit]);

  const smx = useSpring(mx, { stiffness: 60, damping: 20 });
  const smy = useSpring(my, { stiffness: 60, damping: 20 });
  const px = useTransform(smx, [-1, 1], [-18, 18]);
  const py = useTransform(smy, [-1, 1], [-14, 14]);
  const px2 = useTransform(smx, [-1, 1], [26, -26]);
  const py2 = useTransform(smy, [-1, 1], [20, -20]);

  // scroll-linked layers: pinned = dive through the viewer, flow = the original parallax fade
  const groupScale = useTransform([p, fit], ([v, f]: number[]) => f * (pin ? 1 + 0.45 * span(v, 0.1, 0.62) : 1));
  const groupOpacity = useTransform(p, (v) => (pin ? 1 - span(v, 0.16, 0.52) : 1 - span(v, 0, 0.8)));
  const groupFilter = useTransform(p, (v) => (pin && v > 0.18 ? `blur(${(10 * span(v, 0.18, 0.55)).toFixed(1)}px)` : "none"));
  const textY = useTransform(p, (v) => (pin ? -60 * span(v, 0.1, 0.6) : v * 140));
  const artScale = useTransform(p, (v) => (pin ? 1 + 1.25 * span(v, 0.08, 0.58) : 1));
  const artX = useTransform(p, (v) => (pin ? 150 * span(v, 0.08, 0.6) : 0));
  const artY = useTransform(p, (v) => (pin ? -50 * span(v, 0.08, 0.6) : -v * 90));
  const artOpacity = useTransform(p, (v) => (pin ? 1 - span(v, 0.12, 0.42) : 1));
  const bracketScale = useTransform(p, (v) => (pin ? 1 + 0.9 * span(v, 0, 0.65) : 1));
  const bracketOpacity = useTransform(p, (v) => (pin ? 1 - span(v, 0.2, 0.62) : 1));
  const hintOpacity = useTransform(p, (v) => 1 - span(v, 0, pin ? 0.06 : 0.12));

  const ICON_IDS = ["kalendra-ai", "hearthboard", "ledgerwise", "pulse-burnout", "2d-turbo-racing", "tranquil", "minesweeper", "resetta"];
  const icons = ICON_IDS.map((id) => projects.find((pr) => pr.id === id)!).filter((pr) => pr?.media.icon);

  return (
    <>
      <Mesh p={p} pin={pin} />
      {pin && <Rings p={p} />}

      {/* HUD corner brackets */}
      <motion.div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block" style={{ scale: bracketScale, opacity: bracketOpacity }}>
        {["left-5 top-24 border-l border-t", "right-5 top-24 border-r border-t", "bottom-8 left-5 border-b border-l", "bottom-8 right-5 border-b border-r"].map((c) => (
          <motion.span
            key={c}
            className={`absolute h-8 w-8 border-neon/40 ${c}`}
            initial={{ opacity: 0, scale: 1.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: delay + 0.6, duration: 0.9, ease }}
          />
        ))}
      </motion.div>

      <motion.div
        ref={content}
        style={{ scale: groupScale, opacity: groupOpacity, filter: groupFilter }}
        className={`relative mx-auto grid w-full max-w-7xl items-center gap-14 lg:grid-cols-[1.15fr_0.85fr] ${pin ? "pt-16" : ""}`}
      >
        <motion.div style={{ y: textY }} className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.8, ease }}
            className={`glass inline-flex items-center gap-3 rounded-full py-1.5 pl-2 pr-4 font-mono text-[11px] uppercase tracking-[0.2em] text-white/70 ${pin ? "mb-6" : "mb-8"}`}
          >
            <span className="relative flex h-5 w-5 items-center justify-center">
              <span className="absolute h-2 w-2 animate-pulse-ring rounded-full bg-lime" />
              <span className="h-2 w-2 rounded-full bg-lime shadow-[0_0_10px_#a3e635]" />
            </span>
            Portfolio · {new Date().getFullYear()}
          </motion.div>

          <h1 className={`font-display font-bold leading-[0.9] tracking-[-0.04em] text-white ${pin ? "text-[clamp(3.4rem,min(10vw,15svh),8.5rem)]" : "text-[clamp(3.4rem,11vw,9rem)]"}`}>
            <span className="block overflow-hidden pb-2">
              <motion.span
                className="glitch block"
                data-text={first.text}
                initial={{ y: "105%" }}
                animate={{ y: 0 }}
                transition={{ delay, duration: 1, ease }}
                onMouseEnter={first.run}
              >
                {first.text}
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-3">
              <motion.span
                className="glitch text-gradient-anim block"
                data-text={last.text}
                initial={{ y: "105%" }}
                animate={{ y: 0 }}
                transition={{ delay: delay + 0.12, duration: 1, ease }}
                onMouseEnter={last.run}
              >
                {last.text}
              </motion.span>
            </span>
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: delay + 0.45, duration: 0.9, ease }}
            className={`flex items-center gap-3 font-mono text-base text-neon sm:text-lg ${pin ? "mt-5" : "mt-7"}`}
          >
            <span className="text-white/35">{">"}</span>
            <span>{role}</span>
            <span className="h-5 w-[2px] animate-blink bg-neon" />
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: delay + 0.6, duration: 0.9, ease }}
            className={`max-w-xl text-base leading-relaxed text-white/60 sm:text-lg ${pin ? "mt-5" : "mt-6"}`}
          >
            {site.tagline}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: delay + 0.75, duration: 0.9, ease }}
            className={`flex flex-wrap items-center gap-4 ${pin ? "mt-8" : "mt-10"}`}
          >
            <Magnetic>
              <a
                href="#featured"
                data-cursor="View"
                onClick={(e) => { e.preventDefault(); scrollToId("featured"); }}
                className="group relative flex items-center gap-2 overflow-hidden rounded-full bg-white px-7 py-4 text-sm font-semibold text-void"
              >
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-neon to-violet transition-transform duration-500 group-hover:translate-x-0" />
                <span className="relative">Explore my work</span>
                <ArrowUpRight className="relative h-4 w-4 transition-transform group-hover:rotate-45" />
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href="#products"
                onClick={(e) => { e.preventDefault(); scrollToId("products"); }}
                className="glass flex items-center gap-2.5 rounded-full px-7 py-4 text-sm font-semibold text-white transition hover:border-neon/50"
              >
                <Briefcase className="h-4 w-4" /> All products
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href={site.cv}
                download="Hassan-Ali-Alvi-CV.pdf"
                className="flex items-center gap-2.5 rounded-full border border-neon/40 bg-neon/[0.08] px-7 py-4 text-sm font-semibold text-neon transition hover:border-neon hover:bg-neon/15"
              >
                <Download className="h-4 w-4" /> Download CV
              </a>
            </Magnetic>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: delay + 0.9, duration: 0.9, ease }}
            className="mt-6 flex items-center gap-4"
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/55">Find me on</span>
            <SocialIcons />
          </motion.div>

          <motion.dl
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: delay + 1, duration: 1 }}
            className={`grid max-w-xl grid-cols-3 gap-6 border-t border-white/10 pt-6 ${pin ? "mt-8" : "mt-10 sm:mt-14"}`}
          >
            {[
              [stats.products, "Products"],
              [stats.services, "Services"],
              [stats.websites, "Websites"],
            ].map(([n, l]) => (
              <div key={l as string}>
                <dt className="font-display text-3xl font-bold text-white"><Counter to={n as number} /></dt>
                <dd className="mt-1 font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">{l}</dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        {/* holographic identity core */}
        <motion.div style={{ y: artY, x: artX, scale: artScale, opacity: artOpacity }} className="relative mx-auto flex aspect-square w-full max-w-[19.5rem] sm:max-w-[32.5rem] items-center justify-center [container-type:inline-size]">
          <motion.div style={{ x: px, y: py }} className="absolute inset-0">
            <div className="absolute inset-[6%] animate-spin-slow rounded-full border border-dashed border-neon/30" />
            <div className="absolute inset-[16%] animate-spin-reverse rounded-full border border-violet/30" />
            <div className="absolute inset-[26%] animate-spin-slow rounded-full border border-dotted border-magenta/30 [animation-duration:22s]" />
          </motion.div>

          {/* orbiting stack chips */}
          <div className="absolute inset-0 animate-spin-slow [animation-duration:55s]">
            {ORBIT.map((t, i) => {
              const a = (i / ORBIT.length) * 360;
              return (
                <div key={t} className="absolute left-1/2 top-1/2 h-0 w-0" style={{ transform: `rotate(${a}deg) translateY(calc(-1 * 43cqw))` }}>
                  <div style={{ transform: `rotate(${-a}deg)` }}>
                    <div className="animate-spin-reverse [animation-duration:55s]">
                      <span className="glass -ml-8 -mt-3 block whitespace-nowrap rounded-full px-3 py-1 font-mono text-[11px] text-white/75 max-md:hidden">{t}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* core */}
          <motion.div style={{ x: px2, y: py2 }} className="relative flex h-[48%] w-[48%] items-center justify-center">
            <div className="absolute inset-0 animate-pulse rounded-full bg-gradient-to-br from-neon/40 via-violet/35 to-magenta/30 blur-3xl" />
            <div className="beam beam-on glass relative flex h-full w-full animate-float items-center justify-center rounded-full">
              <div className="absolute inset-3 rounded-full border border-white/10" />
              <div className="absolute inset-0 animate-spin-slow rounded-full [animation-duration:12s]">
                <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-neon shadow-[0_0_16px_#22d3ee]" />
              </div>
              <div className="absolute inset-[7px] overflow-hidden rounded-full ring-1 ring-white/20">
                <div className="absolute inset-0 bg-gradient-to-br from-neon/20 via-violet/20 to-magenta/20" />
                <Image src="/hassan.webp" alt={site.name} fill priority sizes="(min-width:1024px) 40vw, 36vw" className="origin-[48%_27%] translate-y-[6%] scale-[1.25] object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-void/40 via-transparent to-neon/10 mix-blend-overlay" />
              </div>
            </div>
          </motion.div>

          {/* floating app icon chips */}
          {icons.slice(0, 4).map((a, i) => {
            const pos = ["left-[2%] top-[14%]", "right-[0%] top-[26%]", "left-[6%] bottom-[16%]", "right-[8%] bottom-[8%]"][i];
            return (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: delay + 0.9 + i * 0.12, type: "spring", stiffness: 200, damping: 14 }}
                className={`absolute ${pos}`}
              >
                <div className="animate-float" style={{ animationDelay: `${i * -1.4}s` }}>
                  <div className="glass rounded-2xl p-1.5 shadow-[0_10px_40px_rgba(139,92,246,0.25)]">
                    <Image src={a.media.icon!} alt={`${a.name} app icon`} width={56} height={56} sizes={remWidthFrom640(3, 3.5)} quality={Q.icon} className="h-12 w-12 rounded-xl sm:h-14 sm:w-14" />
                  </div>
                </div>
              </motion.div>
            );
          })}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: delay + 1.3, duration: 0.9, ease }}
            className="glass absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 font-mono text-[11px] text-white/75"
          >
            <Sparkles className="h-3.5 w-3.5 text-neon" />
            {stats.play} apps on Google Play
          </motion.div>
        </motion.div>
      </motion.div>

      {pin && <Chapter p={p} />}

      <motion.a
        href="#about"
        onClick={(e) => { e.preventDefault(); scrollToId("about"); }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: delay + 1.6 }}
        style={{ opacity: hintOpacity }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[11px] uppercase tracking-[0.3em] text-white/40 transition hover:text-neon xl:flex"
        aria-label="Scroll down"
      >
        Scroll
        <span className="flex h-9 w-5 justify-center rounded-full border border-white/25 pt-2">
          <motion.span className="h-1.5 w-1 rounded-full bg-neon" animate={{ y: [0, 12, 0], opacity: [1, 0.2, 1] }} transition={{ repeat: Infinity, duration: 1.8 }} />
        </span>
        <ArrowDown className="sr-only" />
      </motion.a>
    </>
  );
}

function HeroInner({ delay, mode }: { delay: number; mode: DiveMode }) {
  const pin = mode === "pin";
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  return (
    <PinnedDive
      id="home"
      mode={mode}
      trackSvh={210}
      className={pin ? "" : "flex min-h-[100svh] items-center px-5 pb-20 pt-28 sm:pt-32 md:px-10"}
      stageClassName={pin ? "flex items-center px-10" : ""}
      onMouseMove={(e) => {
        mx.set((e.clientX / window.innerWidth) * 2 - 1);
        my.set((e.clientY / window.innerHeight) * 2 - 1);
      }}
    >
      {(p) => <HeroScene delay={delay} pin={pin} p={p} mx={mx} my={my} />}
    </PinnedDive>
  );
}

export function Hero() {
  const delay = useBootDelay();
  const mode = useDiveMode();
  if (delay === null || mode === null) return <section id="home" className="min-h-svh" />;
  return <HeroInner key={mode} delay={delay} mode={mode} />;
}
