import { useEffect } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

/**
 * Site-wide motion layer: scroll progress bar, 3D tilt + cursor spotlight on cards,
 * and tickers that skew and speed up with scroll velocity.
 */
export function MotionFX() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 24, mass: 0.4 });

  useEffect(() => {
    if (reduce) return;
    const fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;

    // Cards: tilt toward the pointer and light up under it.
    let active: HTMLElement | null = null;
    const reset = (el: HTMLElement) => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); el.style.setProperty("--glow", "0"); };
    const onMove = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.(".card") as HTMLElement | null;
      if (active && active !== el) reset(active);
      active = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el.style.setProperty("--rx", `${((0.5 - py) * 7).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${((px - 0.5) * 9).toFixed(2)}deg`);
      el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      el.style.setProperty("--glow", "1");
    };
    if (fine) window.addEventListener("pointermove", onMove, { passive: true });

    // Tickers: lean into the scroll.
    let last = window.scrollY, v = 0, raf = 0;
    const tracks = () => document.querySelectorAll<HTMLElement>(".ticker-track");
    const tick = () => {
      const y = window.scrollY;
      v += ((y - last) - v) * 0.12;
      last = y;
      const skew = Math.max(-9, Math.min(9, v * -0.35));
      const rate = 1 + Math.min(5, Math.abs(v) * 0.12);
      tracks().forEach((t) => {
        t.style.transform = Math.abs(skew) > 0.05 ? `skewX(${skew.toFixed(2)}deg)` : "";
        t.getAnimations().forEach((a) => { a.playbackRate = rate; });
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
      tracks().forEach((t) => { t.style.transform = ""; t.getAnimations().forEach((a) => { a.playbackRate = 1; }); });
    };
  }, [reduce]);

  if (reduce) return null;
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[150] h-[3px] origin-left bg-gradient-to-r from-accent via-accent to-accent-deep"
    />
  );
}
