import projectsJson from "@/data/projects.json";

export type GroupId = "apps" | "games" | "ai" | "biz" | "web";
/** Products are our own apps and games. Services are work built for others. The two are never listed together. */
export type Kind = "product" | "service";
/** Only products carry a status; services never show one. */
export type Status = "store" | "soon";

export type Img = { src: string; w: number; h: number };

export type Project = {
  id: string;
  name: string;
  group: GroupId;
  kind: Kind;
  status: Status | null;
  caveat: string | null;
  tagline: string;
  summary: string;
  platforms: string[];
  stack: string[];
  features: string[];
  highlights: string[];
  flagship: boolean;
  relation?: string | null;
  links: { github?: string; play?: string; appStore?: string; live?: string; liveLabel?: string; demo?: string };
  /** Google Play download count as Play shows it (e.g. "10K+"). Only set for apps with 5K+ downloads. */
  downloads?: string | null;
  media: { icon: string | null; hero: Img | null; shots: Img[] };
};

export const projects = projectsJson.projects as Project[];
export const groupLabel = projectsJson.groups as Record<GroupId, string>;

/** The four case-study projects, in display order. */
export const flagships = projects.filter((p) => p.flagship);
/** Everything else, shown in the filterable library. */
export const library = projects.filter((p) => !p.flagship);

export const groupOrder: GroupId[] = ["apps", "games", "ai", "biz", "web"];

export const statusLabel: Record<Status, string> = {
  store: "In the stores",
  soon: "Coming soon",
};

const products = projects.filter((p) => p.kind === "product");

export const stats = {
  products: products.length,
  services: projects.length - products.length,
  /** Products with a Google Play listing. */
  play: products.filter((p) => p.links.play).length,
  /** Apps with a public Google Play download count (5K+). */
  downloads: products.filter((p) => p.downloads).length,
  platforms: 4,
  /** futurewatch.co, fwglobal.co, getkalendra.com and hiktextiles.com */
  websites: 4,
};

/** "50K+" → 50_000, for ordering by reach. */
export const downloadsValue = (d?: string | null) => {
  const m = d?.match(/^(\d+)([KM])\+?$/i);
  return m ? Number(m[1]) * (m[2]!.toUpperCase() === "M" ? 1_000_000 : 1_000) : 0;
};
