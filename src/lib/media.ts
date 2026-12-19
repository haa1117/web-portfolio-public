import type { GroupId, Img } from "./data";

/** Covers are 2400 x 1500 (16:10). Every cover frame uses this ratio so a cover is never cropped. */
export const COVER_ASPECT = "16 / 10";

/** True for a 16:10-ish cover (2400 x 1500). Older store graphics (1024 x 500) are wider and get letterboxed instead of cropped. */
export const isCover = (i: Pick<Img, "w" | "h">) => Math.abs(i.w / i.h - 1.6) < 0.12;

/** Longest-edge ratio helper: > 1 is landscape. */
export const ratioOf = (i: Pick<Img, "w" | "h">) => i.w / i.h;
export const isLandscape = (i: Pick<Img, "w" | "h">) => ratioOf(i) >= 1.2;

/**
 * Where a crop should anchor. Wide images keep their centre (covers carry their title at the top and
 * the device in the middle, so the central 85% is the safe zone); tall phone shots show their top.
 */
export const focusClass = (i: Pick<Img, "w" | "h">) => (ratioOf(i) >= 1.4 ? "object-center" : "object-top");

/**
 * The CSS width of something `rem` wide. The page scales its root font size on big monitors
 * (see globals.css), so a rem-sized box is wider on a 4K screen than the same box in a 1280 window; the
 * browser needs the real width in `sizes` to pick a sharp candidate without over-fetching.
 */
export const remWidth = (rem: number) =>
  `(min-width:4400px) ${rem * 36}px, (min-width:3000px) ${rem * 28}px, (min-width:2300px) ${rem * 21}px, (min-width:1920px) ${rem * 18}px, (min-width:1700px) ${rem * 17}px, ${rem * 16}px`;

/** `sizes` for an element that is `rem` wide on phones and `remSm` wide from 640px up. */
export const remWidthFrom640 = (rem: number, remSm: number) => {
  const big = remWidth(remSm).split(", ").slice(0, -1);
  return [...big, `(min-width:640px) ${remSm * 16}px`, `${rem * 16}px`].join(", ");
};

/** Card grid in Projects: 1 / 2 / 3 columns inside a container that stops growing at 80rem. */
export const CARD_SIZES = "(min-width:1280px) 30vw, (min-width:768px) calc(50vw - 3rem), (min-width:640px) calc(50vw - 1.75rem), calc(100vw - 2.5rem)";
/** Featured case-study visual: the left or right half of a two-column block from 1024px up. */
export const FEATURED_SIZES = "(min-width:1920px) 33vw, (min-width:1024px) 40vw, calc(100vw - 4rem)";

/** Quality tiers. Keep in sync with `images.qualities` in next.config.ts. */
export const Q = { thumb: 60, cover: 75, icon: 85 } as const;

/** Accent pair per group, for the gradient shown when a project has no cover. */
export const GROUP_ACCENT: Record<GroupId, [string, string]> = {
  apps: ["#22d3ee", "#8b5cf6"],
  games: ["#8b5cf6", "#f0abfc"],
  ai: ["#f0abfc", "#22d3ee"],
  biz: ["#f59e0b", "#f472b6"],
  web: ["#a3e635", "#22d3ee"],
};
