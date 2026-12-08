"use client";

import { useEffect, useRef, useState } from "react";

/** Animates the first number inside a text value (e.g. "70k KES per CBM") when it scrolls into view. */
export function CountUp({ value, durationMs = 1200 }: { value: string; durationMs?: number }) {
  const match = value.match(/\d+(?:\.\d+)?/);
  const target = match ? Number(match[0]) : 0;
  const [current, setCurrent] = useState(target);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !match || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    setCurrent(0);
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / durationMs);
          const eased = 1 - Math.pow(1 - progress, 3);
          setCurrent(Math.round(target * eased));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, durationMs]);

  if (!match || match.index === undefined) return <span>{value}</span>;

  return (
    <span ref={ref}>
      {value.slice(0, match.index)}
      {current}
      {value.slice(match.index + match[0].length)}
    </span>
  );
}
