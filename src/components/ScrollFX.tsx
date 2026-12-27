import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll choreography: inertia scrolling (Lenis, driven by GSAP's ticker), section-to-section
 * transitions, and depth parallax on characters and background glows.
 * Uses the individual `translate`/`scale` properties so it never fights the CSS float animations.
 */
export function ScrollFX({ ready }: { ready: boolean }) {
  useEffect(() => {
    const mm = gsap.matchMedia();
    let lenis: Lenis | null = null;

    mm.add("(min-width: 0px)", () => {
      lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95, anchors: true });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis?.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      if (!ready) lenis.stop();
      const onReady = (e: Event) => { if ((e as CustomEvent<boolean>).detail) lenis?.start(); else lenis?.stop(); };
      window.addEventListener("scrollfx:ready", onReady);

      const ctx = gsap.context(() => {
        // Hero recedes as the next section rolls over it.
        gsap.to("#top", {
          scale: 0.92, opacity: 0.25, ease: "none", transformOrigin: "50% 100%",
          scrollTrigger: { trigger: "#top", start: "top top", end: "bottom top", scrub: true },
        });

        // Sections rise into place: scale up from slightly small with a rounded top that squares off.
        ["#about", "#projects", "#skills", "#achievements", "#contact"].forEach((sel) => {
          const el = document.querySelector<HTMLElement>(sel);
          if (!el) return;
          gsap.fromTo(el,
            { scale: 0.93, borderTopLeftRadius: 56, borderTopRightRadius: 56, transformOrigin: "50% 0%" },
            { scale: 1, borderTopLeftRadius: 0, borderTopRightRadius: 0, ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "top 25%", scrub: true } });
        });

        // Depth: characters drift against the scroll, glows drift faster the other way.
        document.querySelectorAll<HTMLElement>('img[src*="/characters/"]:not([src*="/look/"]):not([src*="avatar"]):not([src*="hero-body"])').forEach((img, i) => {
          if (img.closest("#experience")) return; // pinned deck: keep it still
          const amt = 70 + (i % 3) * 20;
          ScrollTrigger.create({
            trigger: img, start: "top bottom", end: "bottom top",
            onUpdate: (s) => { img.style.translate = `0 ${((0.5 - s.progress) * amt).toFixed(1)}px`; },
          });
        });
        document.querySelectorAll<HTMLElement>('[aria-hidden="true"].blur-3xl').forEach((g, i) => {
          gsap.to(g, { y: (i % 2 ? 1 : -1) * 160, ease: "none",
            scrollTrigger: { trigger: g.parentElement, start: "top bottom", end: "bottom top", scrub: 0.6 } });
        });

        // Section headings drift slightly slower than the page.
        gsap.utils.toArray<HTMLElement>("section:not(#experience) h2.h-display").forEach((h) => {
          gsap.fromTo(h, { y: 36 }, { y: -36, ease: "none",
            scrollTrigger: { trigger: h, start: "top bottom", end: "bottom top", scrub: true } });
        });

        // Anything marked data-stagger: children rise in one after another.
        gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((g) => {
          gsap.from(Array.from(g.children), {
            y: 60, opacity: 0, scale: 0.92, duration: 0.9, ease: "power3.out", stagger: 0.08, clearProps: "transform,opacity",
            scrollTrigger: { trigger: g, start: "top 88%" },
          });
        });

        // Closing dark footer lifts up like a curtain.
        gsap.fromTo("footer", { yPercent: -12 }, { yPercent: 0, ease: "none",
          scrollTrigger: { trigger: "footer", start: "top bottom", end: "top 30%", scrub: true } });
      });

      return () => {
        ctx.revert();
        window.removeEventListener("scrollfx:ready", onReady);
        gsap.ticker.remove(tick);
        lenis?.destroy();
        lenis = null;
        document.querySelectorAll<HTMLElement>("img").forEach((i) => { i.style.translate = ""; });
      };
    });

    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Lenis is created once; the preloader just holds scrolling until it is done.
    // (Handled via a custom event so the effect above never re-runs and tears down triggers.)
    window.dispatchEvent(new CustomEvent("scrollfx:ready", { detail: ready }));
  }, [ready]);

  return null;
}
