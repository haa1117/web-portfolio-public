"use client";
import { cancelFrame, frame } from "framer-motion";
import { useEffect, useRef } from "react";
import { depth } from "./depth";

type RGB = [number, number, number];

/** Accent along the dive: cyan -> violet -> magenta -> lime at the very bottom. */
const STOPS: [number, RGB][] = [
  [0, [34, 211, 238]],
  [0.3, [139, 92, 246]],
  [0.6, [240, 171, 252]],
  [0.92, [163, 230, 53]],
];

function accentAt(p: number, out: RGB) {
  if (p <= STOPS[0][0]) { out[0] = STOPS[0][1][0]; out[1] = STOPS[0][1][1]; out[2] = STOPS[0][1][2]; return; }
  for (let i = 1; i < STOPS.length; i++) {
    const [p1, c1] = STOPS[i];
    if (p <= p1) {
      const [p0, c0] = STOPS[i - 1];
      const t = (p - p0) / (p1 - p0);
      const e = t * t * (3 - 2 * t);
      out[0] = c0[0] + (c1[0] - c0[0]) * e;
      out[1] = c0[1] + (c1[1] - c0[1]) * e;
      out[2] = c0[2] + (c1[2] - c0[2]) * e;
      return;
    }
  }
  const last = STOPS[STOPS.length - 1][1];
  out[0] = last[0]; out[1] = last[1]; out[2] = last[2];
}

// z bands, far -> near. Each band is drawn as ONE stroked path.
const BANDS = [
  { z: 0.8, alpha: 0.16, width: 0.55, white: 0.75 },
  { z: 0.6, alpha: 0.28, width: 0.75, white: 0.65 },
  { z: 0.42, alpha: 0.42, width: 1.0, white: 0.5 },
  { z: 0.27, alpha: 0.6, width: 1.35, white: 0.38 },
  { z: 0.14, alpha: 0.8, width: 1.8, white: 0.25 },
  { z: 0, alpha: 0.95, width: 2.3, white: 0.15 },
];
const SCROLL_TO_Z = 0.00032; // z units travelled per px scrolled
const BASE_DRIFT = 0.03; // z units per second with the page at rest

/**
 * Fixed full-viewport depth field (Canvas2D). Stars fly toward the camera as the page scrolls,
 * stretch into streaks with scroll velocity and shift hue with page progress.
 * Runs on framer-motion's frame loop; a static frame is drawn for prefers-reduced-motion.
 */
export default function DepthField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const glow = glowRef.current!;
    const ctx = canvas.getContext("2d", { alpha: true })!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const cores = navigator.hardwareConcurrency || 4;
    const lowEnd = coarse || window.innerWidth < 768 || cores <= 4;

    let count = lowEnd ? 150 : window.innerWidth >= 2000 ? 460 : 340;
    let dprCap = lowEnd ? 1.25 : 1.5;
    let W = 0, H = 0, dpr = 1;
    let xs = new Float32Array(count), ys = new Float32Array(count), zs = new Float32Array(count);
    let segs = BANDS.map(() => new Float32Array(count * 4));

    const spawn = (i: number, far: boolean) => {
      const a = Math.random() * Math.PI * 2;
      const r = 0.12 + 0.88 * Math.sqrt(Math.random());
      xs[i] = Math.cos(a) * r * 1.35;
      ys[i] = Math.sin(a) * r;
      zs[i] = far ? 0.85 + Math.random() * 0.15 : 0.03 + Math.random() * 0.97;
    };
    const seed = () => { for (let i = 0; i < count; i++) spawn(i, false); };

    const size = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (W && w === W && Math.abs(h - H) < 120) return false; // URL-bar wobble: keep the buffer
      W = w; H = h;
      dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return true;
    };

    const rgb: RGB = [34, 211, 238];
    let lastGlow = "";
    const paintGlow = () => {
      const g = `radial-gradient(closest-side, rgba(${rgb[0] | 0},${rgb[1] | 0},${rgb[2] | 0},0.20), rgba(${rgb[0] | 0},${rgb[1] | 0},${rgb[2] | 0},0.06) 55%, transparent 100%)`;
      if (g !== lastGlow) { glow.style.backgroundImage = g; lastGlow = g; }
    };

    const mix = (w: number) => `rgb(${(rgb[0] + (255 - rgb[0]) * w) | 0},${(rgb[1] + (255 - rgb[1]) * w) | 0},${(rgb[2] + (255 - rgb[2]) * w) | 0})`;

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };

    /** Draw one set of segments; vel (px/s, signed) sets the streak length. */
    const draw = (vel: number) => {
      ctx.clearRect(0, 0, W, H);
      const f = Math.max(W, H) * 0.3;
      const cx = W / 2 + pointer.x * W * 0.025;
      const cy = H * 0.46 + pointer.y * H * 0.02;
      const trail = 0.0016 + Math.abs(vel) * 0.000016;
      const sgn = vel >= 0 ? 1 : -1;
      const maxLen = Math.min(W, H) * 0.34;
      const counts = new Int32Array(BANDS.length);
      for (let i = 0; i < count; i++) {
        const z = zs[i];
        if (z > 0.97) continue;
        const k = f / z;
        const sx = cx + xs[i] * k - pointer.x * (1 - z) * 26;
        const sy = cy + ys[i] * k - pointer.y * (1 - z) * 20;
        if (sx < -80 || sx > W + 80 || sy < -80 || sy > H + 80) { if (z < 0.5) spawn(i, true); continue; }
        const zb = Math.min(1.1, Math.max(0.02, z + sgn * trail));
        const kb = f / zb;
        let ex = cx + xs[i] * kb - pointer.x * (1 - zb) * 26;
        let ey = cy + ys[i] * kb - pointer.y * (1 - zb) * 20;
        let dx = ex - sx, dy = ey - sy;
        const len = Math.hypot(dx, dy);
        if (len > maxLen) { const s = maxLen / len; dx *= s; dy *= s; ex = sx + dx; ey = sy + dy; }
        let b = 0;
        while (b < BANDS.length - 1 && z <= BANDS[b + 1].z) b++;
        const o = counts[b]++ * 4;
        const arr = segs[b];
        arr[o] = sx; arr[o + 1] = sy; arr[o + 2] = len < 0.7 ? sx + 0.6 : ex; arr[o + 3] = len < 0.7 ? sy : ey;
      }
      ctx.lineCap = "round";
      for (let b = 0; b < BANDS.length; b++) {
        const n = counts[b];
        if (!n) continue;
        const band = BANDS[b];
        ctx.beginPath();
        const arr = segs[b];
        for (let j = 0; j < n; j++) { const o = j * 4; ctx.moveTo(arr[o], arr[o + 1]); ctx.lineTo(arr[o + 2], arr[o + 3]); }
        ctx.globalAlpha = Math.min(1, band.alpha * (1 + Math.min(1, Math.abs(vel) / 3500) * 0.25));
        ctx.lineWidth = band.width;
        ctx.strokeStyle = mix(band.white);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    size();
    seed();

    if (reduce) {
      accentAt(0, rgb);
      paintGlow();
      glow.style.opacity = "0.7";
      draw(0);
      const onResize = () => { if (size()) { draw(0); } };
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }

    // arrival: the camera glides in when the preloader hands off
    let intro = 1;
    const arrive = () => { intro = 0; };
    window.addEventListener("dive:arrive", arrive);
    let seen = false;
    try { seen = sessionStorage.getItem("ri-boot") === "1"; } catch {}
    const arriveTimer = seen ? window.setTimeout(arrive, 250) : 0;

    if (!coarse) window.addEventListener("pointermove", onMove, { passive: true });

    let last = 0;
    let lastY = depth.y.get();
    let frames = 0;
    let slow = 0;
    let adapted = false;

    const tick = ({ timestamp }: { timestamp: number }) => {
      if (document.hidden) { last = 0; return; }
      const dt = last ? Math.min(0.1, (timestamp - last) / 1000) : 0.016;
      last = timestamp;

      const y = depth.y.get();
      const dy = y - lastY;
      lastY = y;
      let vel = depth.velocity.get();
      let introV = 0;
      if (intro < 1) {
        intro = Math.min(1, intro + dt / 2.4);
        introV = Math.pow(1 - intro, 3) * 2600;
      }
      vel += introV;

      pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 3));
      pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 3));

      const dz = BASE_DRIFT * dt + dy * SCROLL_TO_Z + introV * SCROLL_TO_Z * dt;
      for (let i = 0; i < count; i++) {
        let z = zs[i] - dz;
        if (z < 0.025) { spawn(i, true); continue; }
        if (z > 1) { spawn(i, false); zs[i] = 0.03 + Math.random() * 0.1; continue; }
        zs[i] = z;
      }

      accentAt(depth.progress.get(), rgb);
      paintGlow();
      const speed = Math.min(1, Math.abs(vel) / 3000);
      glow.style.opacity = String(0.55 + speed * 0.45);
      glow.style.transform = `translate3d(-50%,-50%,0) scale(${1 + speed * 0.35})`;

      draw(vel);

      // drop to a lighter field if the device cannot hold ~40fps
      if (!adapted && ++frames > 40) {
        if (dt > 0.026) slow++;
        if (frames > 160) {
          adapted = true;
          if (slow > 55 && count > 100) {
            count = Math.max(100, Math.round(count * 0.55));
            dprCap = 1;
            W = 0;
            size();
            xs = xs.slice(0, count); ys = ys.slice(0, count); zs = zs.slice(0, count);
            segs = BANDS.map(() => new Float32Array(count * 4));
          }
        }
      }
    };

    frame.update(tick as never, true);
    const onResize = () => size();
    window.addEventListener("resize", onResize);
    return () => {
      cancelFrame(tick as never);
      window.clearTimeout(arriveTimer);
      window.removeEventListener("dive:arrive", arrive);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        ref={glowRef}
        className="absolute left-1/2 top-[46%] h-[110vmax] w-[110vmax] max-w-none opacity-60 will-change-transform"
        style={{ transform: "translate3d(-50%,-50%,0)" }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
