import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    // Sources are 2400px covers and 512px icons. Candidates stop at 2560 (a 1x 2560 monitor, or a 2x laptop
    // card) so nothing is served above its source, and the 480 step keeps small phones off the 640 file.
    deviceSizes: [480, 640, 828, 1080, 1280, 1600, 1920, 2560],
    imageSizes: [48, 64, 96, 128, 192, 256, 384],
    // 60 thumbnails, 75 covers, 85 icons: Next 16 coerces anything else to the nearest entry. The default 4 hour
    // cache TTL stays: images are replaced in place (same file names), so a longer TTL would serve stale covers.
    qualities: [60, 75, 85],
  },
};

export default nextConfig;
