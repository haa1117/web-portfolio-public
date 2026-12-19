"use client";
import { MotionConfig } from "framer-motion";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { About } from "./About";
import { Backdrop } from "./Backdrop";
import { CommandPalette } from "./CommandPalette";
import { Contact } from "./Contact";
import { Cursor } from "./Cursor";
import { Footer } from "./Footer";
import { Hero } from "./Hero";
import { Marquee } from "./Marquee";
import { Nav } from "./Nav";
import { Education } from "./Education";
import { ExperienceSection } from "./Experience";
import { Featured } from "./Featured";
import { Projects } from "./Projects";
import { Services } from "./Services";
import { Preloader } from "./Preloader";
import { Skills } from "./Skills";
import { Toaster } from "./Toaster";
import { Websites } from "./Websites";
import { DepthMeter } from "./motion/DepthMeter";
import { SmoothScroll } from "./motion/SmoothScroll";

// The canvas is not needed for first paint: split it into its own chunk and mount it when the browser is idle.
const DepthField = dynamic(() => import("./motion/DepthField"), { ssr: false });

export function Shell() {
  const [palette, setPalette] = useState(false);
  const [late, setLate] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setLate(true), 300);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll />
      <Preloader />
      <Backdrop />
      {late && <DepthField />}
      <DepthMeter />
      <Cursor />
      <Nav onPalette={() => setPalette(true)} />
      <CommandPalette open={palette} setOpen={setPalette} />
      <Toaster />
      <main className="relative z-10">
        <Hero />
        <Marquee />
        <About />
        <ExperienceSection />
        <Featured />
        <Services />
        <Marquee reverse />
        <Projects kind="product" />
        <Projects kind="service" />
        <Websites />
        <Skills />
        <Education />
        <Contact />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </MotionConfig>
  );
}
