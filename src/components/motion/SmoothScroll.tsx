"use client";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { cancelFrame, frame } from "framer-motion";
import { useEffect } from "react";
import { depth } from "./depth";
import { setLenis } from "./scroll";

type Tick = { timestamp: number };

/**
 * Lenis smooth scroll driven by framer-motion's frame loop, so the page has ONE rAF.
 * Desktop wheel gets inertia; touch keeps native scrolling (syncTouch off).
 * With prefers-reduced-motion nothing is smoothed, but the shared depth state still updates.
 */
export function SmoothScroll() {
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;

    const startLenis = () => {
      const lenis = new Lenis({
        autoRaf: false,
        lerp: 0.085,
        wheelMultiplier: 0.95,
        smoothWheel: true,
        syncTouch: false,
        allowNestedScroll: true,
        stopInertiaOnNavigate: true,
        respectReducedMotion: false,
      });
      setLenis(lenis);
      let lastY = lenis.scroll;
      let lastT = 0;
      let v = 0;
      const tick = ({ timestamp }: Tick) => {
        lenis.raf(timestamp);
        const dt = lastT ? Math.min(100, timestamp - lastT) : 16.7;
        lastT = timestamp;
        const y = lenis.scroll;
        const raw = dt > 0 ? ((y - lastY) / dt) * 1000 : 0;
        lastY = y;
        v += (raw - v) * (1 - Math.exp(-dt / 110));
        if (Math.abs(v) < 0.5) v = 0;
        depth.y.set(y);
        depth.progress.set(lenis.limit > 0 ? Math.min(1, Math.max(0, y / lenis.limit)) : 0);
        depth.velocity.set(v);
      };
      frame.update(tick as never, true);
      return () => {
        cancelFrame(tick as never);
        setLenis(null);
        lenis.destroy();
      };
    };

    const startNative = () => {
      const update = () => {
        const y = window.scrollY;
        const limit = document.documentElement.scrollHeight - window.innerHeight;
        depth.y.set(y);
        depth.progress.set(limit > 0 ? Math.min(1, Math.max(0, y / limit)) : 0);
        depth.velocity.set(0);
      };
      update();
      window.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
      return () => {
        window.removeEventListener("scroll", update);
        window.removeEventListener("resize", update);
      };
    };

    const setup = () => {
      stop?.();
      stop = mq.matches ? startNative() : startLenis();
    };
    setup();
    mq.addEventListener("change", setup);
    return () => {
      mq.removeEventListener("change", setup);
      stop?.();
    };
  }, []);

  return null;
}
