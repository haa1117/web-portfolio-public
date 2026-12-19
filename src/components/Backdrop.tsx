/** Layered ambient background: aurora blobs, blueprint grid, vignette and a slow scanline. */
export function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute -left-[28%] -top-[34%] h-[84vw] w-[84vw] animate-aurora rounded-full bg-[radial-gradient(closest-side,rgba(139,92,246,0.28),transparent)]" />
      <div className="absolute -right-[26%] top-[8%] h-[74vw] w-[74vw] animate-aurora rounded-full bg-[radial-gradient(closest-side,rgba(34,211,238,0.16),transparent)] [animation-delay:-6s] [animation-direction:alternate-reverse]" />
      <div className="absolute bottom-[-40%] left-[12%] h-[68vw] w-[68vw] animate-aurora rounded-full bg-[radial-gradient(closest-side,rgba(240,171,252,0.11),transparent)] [animation-delay:-11s]" />
      <div className="bg-grid mask-fade-y absolute inset-0 opacity-70" />
      <div className="absolute inset-x-0 top-0 h-px animate-scan bg-gradient-to-r from-transparent via-neon/40 to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(4,5,10,0.85)_100%)]" />
    </div>
  );
}
