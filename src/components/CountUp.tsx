import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";

/** Counts the first number in `value` up from zero when it scrolls into view ("18+" stays "18+"). */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const m = value.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!m || !inView || reduce) return;
    const c = animate(0, parseFloat(m[2]), { duration: 1.6, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setN(v) });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, value]);

  if (!m) return <span ref={ref}>{value}</span>;
  const dec = (m[2].split(".")[1] ?? "").length;
  const shown = reduce || !inView ? (reduce ? m[2] : (0).toFixed(dec)) : n.toFixed(dec);
  return <span ref={ref}>{m[1]}{shown}{m[3]}</span>;
}
