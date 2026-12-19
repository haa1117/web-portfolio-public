"use client";
import { ArrowUpRight, Briefcase, Brain, Download, Gamepad2, Globe2, Smartphone, Tag } from "lucide-react";
import Image from "next/image";
import { statusLabel, type GroupId, type Project, type Status } from "@/lib/data";
import { COVER_ASPECT, GROUP_ACCENT, focusClass, isCover, remWidth, Q } from "@/lib/media";
import { AppleIcon, GithubIcon } from "./icons";

function PlayLogo({ className = "h-4 w-4" }: { className?: string }) {
  return <Image src="/google-play.webp" alt="" width={96} height={96} className={className} />;
}

const statusStyle: Record<Status, string> = {
  store: "bg-lime/10 text-lime ring-lime/30",
  soon: "bg-amber-400/10 text-amber-300 ring-amber-300/30",
};

export function StatusBadge({ status, className = "" }: { status: Status | null; className?: string }) {
  if (!status) return null;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider ring-1 backdrop-blur-md ${statusStyle[status]} ${className}`}>
      {status === "store" && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {statusLabel[status]}
    </span>
  );
}

/** "10K+ downloads" — the Google Play download count, shown only for apps that have reached 5K+. */
export function DownloadsChip({ value, className = "" }: { value?: string | null; className?: string }) {
  if (!value || value === "0+") return null;
  return (
    <span title="Downloads on Google Play" className={`inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-white ring-1 ring-white/20 backdrop-blur-md ${className}`}>
      <Download className="h-3 w-3 text-neon" aria-hidden /> {value} downloads
    </span>
  );
}

export const groupIcon: Record<GroupId, typeof Globe2> = {
  apps: Smartphone,
  games: Gamepad2,
  ai: Brain,
  biz: Briefcase,
  web: Globe2,
};

/** Project icon (store icon where one exists, otherwise a category glyph on the group's accent). */
export function ProjectIcon({ p, size = 44 }: { p: Project; size?: number }) {
  const G = groupIcon[p.group];
  const box = { width: `${size / 16}rem`, height: `${size / 16}rem` };
  if (p.media.icon) {
    // Icons ship at 512px and are drawn at 40-64 rem-px; `sizes` lets a 3x phone pick a 192 candidate instead of the 1x one.
    return <Image src={p.media.icon} alt={`${p.name} icon`} width={size} height={size} sizes={remWidth(size / 16)} quality={Q.icon} className="shrink-0 rounded-[22%] ring-1 ring-white/15" style={box} />;
  }
  const [a, b] = GROUP_ACCENT[p.group];
  return (
    <span className="flex shrink-0 items-center justify-center rounded-[22%] text-white ring-1 ring-white/15" style={{ ...box, background: `linear-gradient(135deg, ${a}55, ${b}33)` }}>
      <G className="h-1/2 w-1/2" />
    </span>
  );
}

const btn =
  "tap-h inline-flex items-center gap-2 rounded-full px-4 py-2 text-[0.8125rem] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon";

export function ProjectLinks({ p, size = "sm" }: { p: Project; size?: "sm" | "lg" }) {
  const pad = size === "lg" ? "!px-5 !py-3 !text-sm" : "";
  const { live, liveLabel, demo, play, appStore, github } = p.links;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {live && (
        <a href={live} target="_blank" rel="noreferrer" className={`${btn} ${pad} bg-white text-void hover:bg-neon`}>
          {liveLabel ?? "Visit website"} <ArrowUpRight className="h-4 w-4" />
        </a>
      )}
      {demo && (
        <a href={demo} target="_blank" rel="noreferrer" aria-label={`Open ${p.name}`} className={`${btn} ${pad} border border-neon/50 text-neon hover:border-neon hover:bg-neon/10`}>
          Live link <ArrowUpRight className="h-4 w-4" />
        </a>
      )}
      {play && (
        <a href={play} target="_blank" rel="noreferrer" aria-label={`${p.name} on Google Play`} className={`${btn} ${pad} ${live ? "border border-white/20 text-white hover:border-lime hover:text-lime" : "bg-white text-void hover:bg-lime"}`}>
          <PlayLogo className="h-4 w-4" /> Google Play
        </a>
      )}
      {appStore && (
        <a href={appStore} target="_blank" rel="noreferrer" aria-label={`${p.name} on the App Store`} className={`${btn} ${pad} border border-white/20 text-white hover:border-white/60`}>
          <AppleIcon className="h-4 w-4" /> {p.platforms.some((x) => /apple tv/i.test(x)) ? "App Store · Apple TV" : "App Store"}
        </a>
      )}
      {github && (
      <a href={github} target="_blank" rel="noreferrer" aria-label={`${p.name} on GitHub`} className={`${btn} ${pad} border border-white/20 text-white/85 hover:border-white/60 hover:text-white`}>
        <GithubIcon className="h-4 w-4" /> GitHub
      </a>
      )}
    </div>
  );
}

export function Chips({ items, tone = "stack" }: { items: string[]; tone?: "stack" | "platform" }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <li
          key={t}
          className={
            tone === "platform"
              ? "rounded-md border border-white/15 px-2 py-1 font-mono text-[11px] uppercase tracking-wide text-white/70"
              : "rounded-md bg-white/[0.06] px-2 py-1 font-mono text-[11px] text-white/75 ring-1 ring-white/[0.08]"
          }
        >
          {t}
        </li>
      ))}
    </ul>
  );
}

/**
 * Card cover. Frames are always 16:10, the ratio of the 2400 x 1500 covers, so a cover is shown whole and
 * every card in a row has the same height. Without a cover, phone screens (when there are some) or an
 * accent gradient with the project's icon take its place.
 */
export function Cover({ p, sizes, priority = false }: { p: Project; sizes: string; priority?: boolean }) {
  const { hero, shots } = p.media;
  const frame = "relative overflow-hidden bg-ink";
  if (hero) {
    return (
      <div className={frame} style={{ aspectRatio: COVER_ASPECT }}>
        <Image
          src={hero.src}
          alt={`${p.name}: ${p.links.play ? "store listing graphic" : "cover"}`}
          width={hero.w}
          height={hero.h}
          sizes={sizes}
          quality={Q.cover}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          className={`h-full w-full ${isCover(hero) ? `object-cover ${focusClass(hero)}` : "object-contain"} transition-transform duration-700 group-hover:scale-[1.04]`}
        />
      </div>
    );
  }
  const phones = shots.filter((s) => s.h > s.w).slice(0, 3);
  if (phones.length >= 2) {
    return (
      <div className={`${frame} flex items-start justify-center gap-3 bg-gradient-to-b from-[#12162b] to-ink px-4 pt-5`} style={{ aspectRatio: COVER_ASPECT }}>
        {phones.map((s, i) => (
          <Image key={s.src} src={s.src} alt={`${p.name} screen ${i + 1}`} width={s.w} height={s.h} sizes={remWidth(8)} quality={Q.thumb} className="h-[125%] w-auto max-w-none rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] ring-1 ring-white/10 transition-transform duration-500 group-hover:-translate-y-2" style={{ height: "125%", width: "auto" }} />
        ))}
      </div>
    );
  }
  const [a, b] = GROUP_ACCENT[p.group];
  return (
    <div
      className={`${frame} flex flex-col items-center justify-center gap-3`}
      style={{ aspectRatio: COVER_ASPECT, background: `radial-gradient(120% 90% at 20% 0%, ${a}40, transparent 60%), radial-gradient(100% 90% at 90% 100%, ${b}33, transparent 60%), #0a0d1c` }}
    >
      <ProjectIcon p={p} size={72} />
    </div>
  );
}
