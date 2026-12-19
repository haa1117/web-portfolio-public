"use client";
import { motion, type MotionValue } from "framer-motion";
import { Check, Link2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { flagships, type Project } from "@/lib/data";
import { FEATURED_SIZES, Q, focusClass, isLandscape } from "@/lib/media";
import { Chips, DownloadsChip, ProjectLinks, StatusBadge } from "./ProjectBits";
import { Stratum } from "./motion/Stratum";
import { StackCard, useStackArrivals, useStackEnabled } from "./motion/PinnedDive";
import { SectionHeading } from "./Reveal";

const ACCENT: Record<string, string> = {
  "kalendra-website": "#fb923c",
  "kalendra-ai": "#f97316",
  hearthboard: "#facc15",
  "al-noor": "#34d399",
  "hik-textiles": "#a3e635",
};
const HOST: Record<string, string> = {
  "kalendra-website": "getkalendra.com",
  "al-noor": "app-eight-brown-88.vercel.app",
  "hik-textiles": "hiktextiles.com",
};

const FEATURED_GROUPS = [
  { title: "Products", list: flagships.filter((p) => p.kind === "product") },
  { title: "Services", list: flagships.filter((p) => p.kind === "service") },
];

/**
 * The main visual of a case study: the 16:10 cover with a thumbnail switcher for the other shots. Web
 * projects get a browser frame; products show the cover on its own because it already contains the device.
 */
function GalleryVisual({ p, accent, chrome }: { p: Project; accent: string; chrome: boolean }) {
  const all = [p.media.hero!, ...p.media.shots];
  const multi = all.length > 1;
  const [i, setI] = useState(0);
  const cur = all[i];
  const frame = (
    <div className="relative" style={{ aspectRatio: `${cur.w} / ${cur.h}` }}>
      <Image key={cur.src} src={cur.src} alt={`${p.name} ${i === 0 ? "cover" : `screenshot ${i} of ${all.length - 1}`}`} fill sizes={FEATURED_SIZES} quality={Q.cover} className="object-cover" />
    </div>
  );
  return (
    <div className="relative">
      <div className="absolute -inset-6 rounded-[40px] opacity-25 blur-3xl" style={{ background: accent }} />
      <div className="glass relative overflow-hidden rounded-2xl shadow-2xl">
        {chrome && (
          <div className="flex items-center gap-2 border-b border-white/10 bg-black/40 px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            <span className="mx-auto flex max-w-[70%] items-center gap-2 truncate rounded-md bg-white/[0.06] px-4 py-1 font-mono text-[11px] text-white/65">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-lime" /> {HOST[p.id]}
            </span>
          </div>
        )}
        {frame}
      </div>
      {multi && <ul className="relative mt-4 grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(44px, 1fr))" }} aria-label={`${p.name} screenshots`}>
        {all.slice(0, 5).map((s, k) => (
          <li key={s.src}>
            <button
              onClick={() => setI(k)}
              aria-label={k === 0 ? `Show ${p.name} cover` : `Show ${p.name} screenshot ${k}`}
              aria-pressed={k === i}
              className={`tap-h relative block w-full overflow-hidden rounded-lg ring-1 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon ${k === i ? "opacity-100 ring-2" : "opacity-55 ring-white/15 hover:opacity-90"}`}
              style={{ aspectRatio: "16 / 10", ...(k === i ? { ["--tw-ring-color" as string]: accent } : {}) }}
            >
              <Image src={s.src} alt="" fill sizes="(min-width:1920px) 7vw, (min-width:1024px) 9vw, 21vw" quality={Q.thumb} className={`object-cover ${focusClass(s)}`} />
            </button>
          </li>
        ))}
      </ul>}
    </div>
  );
}

/** Three Play-listing phone graphics in a fan (mobile flagships). */
function PhoneVisual({ p, accent }: { p: Project; accent: string }) {
  const s = p.media.shots.slice(0, 3);
  const order = [s[1], s[0], s[2]].filter(Boolean);
  return (
    <div className="relative mx-auto w-full max-w-[34rem]">
      <div className="absolute inset-x-8 inset-y-10 rounded-full opacity-30 blur-3xl" style={{ background: accent }} />
      <div className="relative flex items-end justify-center gap-2 sm:gap-4">
        {order.map((img, k) => {
          const center = k === 1;
          return (
            <motion.div
              key={img.src}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, margin: "-60px" }}
              transition={{ delay: 0.1 * k, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className={`relative overflow-hidden rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.55)] ring-1 ring-white/15 ${center ? "z-10 w-[40%]" : "w-[30%] mb-4 sm:mb-8"}`}
              style={{ aspectRatio: `${img.w} / ${img.h}` }}
            >
              <Image src={img.src} alt={`${p.name} Google Play graphic ${k + 1}`} fill sizes="(min-width:1024px) 17vw, 40vw" quality={Q.cover} className="object-cover" />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function FlagshipBlock({ p, i, arrivals, stack }: { p: Project; i: number; arrivals: MotionValue<number>[]; stack: boolean }) {
  const accent = ACCENT[p.id] ?? "#22d3ee";
  const web = p.id === "kalendra-website" || p.id === "al-noor" || p.id === "hik-textiles";
  const flip = i % 2 === 1;
  return (
    <StackCard id={`featured-${p.id}`} index={i} arrivals={arrivals} enabled={stack}>
      <article aria-labelledby={`t-${p.id}`} className="glass rounded-[28px] p-5 sm:p-8 lg:p-12" style={{ backgroundColor: "#070912" }}>
        <div className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${flip ? "lg:[&>*:first-child]:order-2" : ""}`}>
          {p.media.hero && isLandscape(p.media.hero) ? <GalleryVisual p={p} accent={accent} chrome={web} /> : <PhoneVisual p={p} accent={accent} />}

          <div>
            <div className="mb-4 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em]" style={{ color: accent }}>
              <span className="text-white/50">0{i + 1}</span>
              <span className="h-px w-8" style={{ background: accent }} />
              {p.id === "hik-textiles" ? "Website" : "Flagship"}
              <StatusBadge status={p.status} />
              <DownloadsChip value={p.downloads} />
            </div>
            <h3 id={`t-${p.id}`} className="font-display text-4xl font-bold tracking-tight text-white md:text-5xl">{p.name}</h3>
            <p className="mt-3 text-lg font-medium leading-snug text-white/85 md:text-xl">{p.tagline}</p>
            <p className="mt-4 text-[0.9375rem] leading-relaxed text-white/65">{p.summary}</p>

            {p.caveat && <p className="mt-4 text-sm leading-relaxed text-white/55">{p.caveat}</p>}

            {p.relation && (
              <p className="mt-5 flex gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-sm leading-relaxed text-white/70">
                <Link2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: accent }} /> <span>{p.relation}</span>
              </p>
            )}

            <h4 className="mt-7 font-mono text-[11px] uppercase tracking-[0.22em] text-white/55">What it does</h4>
            <ul className="mt-3 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {p.features.slice(0, 4).map((f) => (
                <li key={f} className="flex gap-2.5 text-[0.8125rem] leading-snug text-white/70">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: accent }} /> {f}
                </li>
              ))}
            </ul>

            {p.highlights.length > 0 && (
              <>
                <h4 className="mt-7 font-mono text-[11px] uppercase tracking-[0.22em] text-white/55">Engineering highlights</h4>
                <ul className="mt-3 space-y-2">
                  {p.highlights.slice(0, 3).map((h) => (
                    <li key={h} className="border-l-2 pl-3 text-[0.8125rem] leading-snug text-white/65" style={{ borderColor: `${accent}88` }}>{h}</li>
                  ))}
                </ul>
              </>
            )}

            <div className="mt-7 space-y-3">
              <Chips items={p.platforms} tone="platform" />
              <Chips items={p.stack} />
            </div>
            <div className="mt-8"><ProjectLinks p={p} size="lg" /></div>
          </div>
        </div>
      </article>
    </StackCard>
  );
}

function FlagshipGroup({ title, list }: { title: string; list: Project[] }) {
  const stack = useStackEnabled();
  const arrivals = useStackArrivals(list.length);
  return (
    <div className="mb-16 last:mb-0">
      <h3 className="mb-6 font-display text-2xl font-bold text-white md:text-3xl">{title}</h3>
      <div>
        {list.map((p, i) => <FlagshipBlock key={p.id} p={p} i={i} arrivals={arrivals} stack={stack} />)}
      </div>
    </div>
  );
}

export function Featured() {
  return (
    <Stratum id="featured" className="px-5 py-28 md:px-10 md:py-40">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          index="03"
          eyebrow="Featured work"
          title="Built end to end."
          gradientFrom={2}
          blurb="Two of our own products, then work built for others: a launch site, a ledger system that replaced a spreadsheet and a corporate site for a yarn manufacturer."
        />
        {FEATURED_GROUPS.map((g) => <FlagshipGroup key={g.title} title={g.title} list={g.list} />)}
      </div>
    </Stratum>
  );
}
