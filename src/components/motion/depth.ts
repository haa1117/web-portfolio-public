import { motionValue } from "framer-motion";

/** Reported depth at the very bottom of the page, in metres (purely cosmetic). */
export const DEPTH_MAX_M = 3000;

/**
 * Shared scroll state for the whole dive. One writer (SmoothScroll, once per frame),
 * many readers (DepthField, DepthMeter, Marquee, ...). Plain MotionValues, so reading
 * never re-renders React.
 */
export const depth = {
  /** current scroll position in px (Lenis-smoothed when Lenis is running) */
  y: motionValue(0),
  /** 0..1 across the scrollable page */
  progress: motionValue(0),
  /** smoothed signed scroll velocity in px/s (positive = scrolling down) */
  velocity: motionValue(0),
};
