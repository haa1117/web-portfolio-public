import { useEffect } from "react";
import type Lenis from "lenis";

/** Module-level handle so any component can scroll without prop drilling. */
export const scroller: { lenis: Lenis | null; locks: number } = { lenis: null, locks: 0 };

const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function applyLock() {
  if (typeof document === "undefined") return;
  const locked = scroller.locks > 0;
  document.documentElement.style.overflow = locked ? "hidden" : "";
  if (locked) scroller.lenis?.stop();
  else scroller.lenis?.start();
}

export function setLenis(l: Lenis | null) {
  scroller.lenis = l;
  applyLock();
}

/** Freeze page scroll (modals, menus, preloader). Returns the matching release function. */
export function lockScroll(): () => void {
  scroller.locks++;
  applyLock();
  let released = false;
  return () => {
    if (released) return;
    released = true;
    scroller.locks = Math.max(0, scroller.locks - 1);
    applyLock();
  };
}

export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    return lockScroll();
  }, [active]);
}

/** Layout position from the top of the document. Ignores CSS transforms, unlike getBoundingClientRect. */
export function layoutTop(el: HTMLElement): number {
  let y = 0;
  let n: HTMLElement | null = el;
  while (n) {
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return y;
}

export function scrollToY(y: number, opts: { immediate?: boolean } = {}) {
  const from = window.scrollY;
  const target = Math.max(0, Math.round(y));
  const lenis = scroller.lenis;
  if (lenis && !reducedMotion()) {
    const dist = Math.abs(target - from);
    lenis.scrollTo(target, {
      immediate: opts.immediate,
      duration: Math.min(2.6, Math.max(0.9, dist / 2600)),
      easing: easeOutQuart,
    });
  } else {
    window.scrollTo({ top: target, behavior: opts.immediate || reducedMotion() ? "auto" : "smooth" });
  }
}

/** Smooth-scroll to an element id (section or anchor). Safe to call from any handler. */
export function scrollToId(id: string, offset = 0) {
  if (id === "home") return scrollToY(0);
  const el = document.getElementById(id);
  if (el) scrollToY(layoutTop(el) + offset);
}

export function scrollToTop() {
  scrollToY(0);
}

/** Hook form for components that want the Lenis instance itself (may be null on touch-less/reduced-motion setups). */
export function useLenis() {
  return scroller.lenis;
}
