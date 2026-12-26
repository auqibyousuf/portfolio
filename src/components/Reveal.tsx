import type { ReactNode } from "react";
import { motion, type Variants } from "framer-motion";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Fade, rise, de-blur and settle on first entry. Content is plain when motion is reduced (see CSS). */
export function Reveal({ children, delay = 0, className = "", from = "up" }: { children: ReactNode; delay?: number; className?: string; from?: "up" | "left" | "right" | "scale" }) {
  const start = {
    up: { y: 40, scale: 0.98 },
    left: { x: -50 },
    right: { x: 50 },
    scale: { scale: 0.88 },
  }[from];
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, filter: "blur(10px)", ...start }}
      whileInView={{ opacity: 1, filter: "blur(0px)", x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

const word: Variants = {
  hidden: { y: "115%", rotate: 4 },
  show: (i: number) => ({ y: "0%", rotate: 0, transition: { duration: 0.9, delay: i * 0.055, ease: EASE } }),
};

/** Headline that rises word by word out of a mask. */
export function Words({ text, className = "" }: { text: string; className?: string }) {
  const parts = text.split(" ");
  return (
    <motion.span className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }} aria-label={text}>
      {parts.map((w, i) => (
        <span key={i} aria-hidden="true" className="inline-block overflow-hidden pb-[0.1em] align-bottom">
          <motion.span custom={i} variants={word} className="inline-block origin-bottom-left will-change-transform">
            {w}
            {i < parts.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}
