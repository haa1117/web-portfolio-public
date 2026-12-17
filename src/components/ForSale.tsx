"use client";
import { ArrowUpRight, Handshake } from "lucide-react";
import { askToBuy, downloadsValue, forSale, stats, type Project } from "@/lib/data";
import { DownloadsChip, ProjectIcon } from "./ProjectBits";
import { Reveal, SectionHeading } from "./Reveal";

/** Flagships scroll to their Featured block; everything else opens in the project library. */
function openProject(id: string) {
  const featured = document.getElementById(`featured-${id}`);
  if (featured) featured.scrollIntoView({ behavior: "smooth", block: "center" });
  else window.dispatchEvent(new CustomEvent("open-project", { detail: id }));
}

function TopCard({ p, i }: { p: Project; i: number }) {
  return (
    <Reveal delay={(i % 3) * 0.06}>
      <article className="glass flex h-full flex-col rounded-2xl p-5 transition hover:border-neon/40">
        <div className="flex items-center gap-4">
          <ProjectIcon p={p} size={56} />
          <div className="min-w-0">
            <h3 className="truncate font-display text-lg font-bold text-white">{p.name}</h3>
            <p className="truncate font-mono text-[0.625rem] uppercase tracking-wider text-white/55">{p.platforms.slice(0, 3).join(" · ")}</p>
          </div>
        </div>
        <p className="mt-4 flex-1 text-sm leading-relaxed text-white/65">{p.tagline}</p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <DownloadsChip value={p.downloads} />
          <button onClick={() => askToBuy(p.name)} className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-[0.8125rem] font-semibold text-white transition hover:border-neon hover:text-neon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon">
            Ask about buying <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      </article>
    </Reveal>
  );
}

export function ForSale() {
  const top = forSale.filter((p) => downloadsValue(p.downloads) >= 5000);
  const rest = forSale.filter((p) => downloadsValue(p.downloads) < 5000);
  return (
    <section id="for-sale" className="relative px-5 py-28 md:px-10 md:py-40">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          index="06"
          eyebrow="For sale"
          title="Our products are for sale."
          gradientFrom={3}
          blurb={`As well as building for clients, Future Watch also deals in product sales. Every app and game tagged “For sale” in this portfolio — ${stats.forSale} in all — can be acquired outright or licensed for your own business. The ones with the most reach are first.`}
        />

        {top.length > 0 && (
          <>
            <h3 className="mb-5 font-mono text-[0.6875rem] uppercase tracking-[0.22em] text-white/55">Proven on Google Play · 5K+ downloads</h3>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {top.map((p, i) => <TopCard key={p.id} p={p} i={i} />)}
            </div>
          </>
        )}

        <Reveal>
          <h3 className="mb-5 mt-14 font-mono text-[0.6875rem] uppercase tracking-[0.22em] text-white/55">Everything else that&apos;s for sale</h3>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {rest.map((p) => (
              <li key={p.id}>
                <button
                  onClick={() => openProject(p.id)}
                  className="glass group flex w-full items-center gap-3 rounded-xl p-3 text-left transition hover:border-neon/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
                >
                  <ProjectIcon p={p} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-white">{p.name}</span>
                    <span className="block truncate font-mono text-[0.625rem] uppercase tracking-wider text-white/45">{p.status === "soon" ? "Coming soon" : p.platforms.slice(0, 2).join(" · ")}</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-white/40 transition group-hover:rotate-45 group-hover:text-neon" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal>
          <div className="glass mt-10 flex flex-col gap-6 rounded-2xl p-6 md:flex-row md:items-center md:justify-between md:p-8">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-neon/20 to-violet/20 text-neon ring-1 ring-white/10"><Handshake className="h-6 w-6" aria-hidden /></span>
              <div>
                <h3 className="font-display text-lg font-bold text-white">Want one of these?</h3>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-white/65">Tell us which product and whether you&apos;re looking to buy it or license it. Client work and other builds shown elsewhere in this portfolio are not part of the sale.</p>
              </div>
            </div>
            <button onClick={() => askToBuy()} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-void transition hover:bg-neon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon">
              Contact us about buying <ArrowUpRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
