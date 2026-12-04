"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

type AnimatedCounterProps = {
  value: string;
  durationMs?: number;
};

type ParsedValue = {
  prefix: string;
  target: number;
  suffix: string;
};

// Animates the last number found in the string (e.g. "56+" -> 56, "0-21" ->
// animates the 21 while "0-" stays a static prefix). Falls back to rendering
// the raw string untouched if it contains no digits at all.
function parseValue(value: string): ParsedValue | null {
  const matches = [...value.matchAll(/\d+/g)];
  if (matches.length === 0) return null;
  const last = matches[matches.length - 1];
  const start = last.index ?? 0;
  return {
    prefix: value.slice(0, start),
    target: parseInt(last[0], 10),
    suffix: value.slice(start + last[0].length),
  };
}

const STEPS = 30;

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mql = window.matchMedia?.(REDUCED_MOTION_QUERY);
  mql?.addEventListener?.("change", onChange);
  return () => mql?.removeEventListener?.("change", onChange);
}

const getReducedMotion = () => window.matchMedia?.(REDUCED_MOTION_QUERY).matches ?? false;

// The server can't know the setting. Reporting false there means the server
// HTML and the hydration render agree (both show 0), and React then
// re-renders with the real value. lib/usePrefersReducedMotion reads it during
// the first client render instead, which would put a different number in
// the hydration render than in the server HTML.
const getServerReducedMotion = () => false;

export function AnimatedCounter({ value, durationMs = 1200 }: AnimatedCounterProps) {
  const parsed = useMemo(() => parseValue(value), [value]);
  const [display, setDisplay] = useState(0);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, getServerReducedMotion);
  const hasAnimated = useRef(false);
  const spanRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Under reduced motion the final number is rendered directly (below), so
    // there is nothing to animate and no state to set.
    if (!parsed || reducedMotion) return;

    function animate() {
      if (hasAnimated.current || !parsed) return;
      hasAnimated.current = true;

      let step = 0;
      const stepMs = durationMs / STEPS;
      const interval = setInterval(() => {
        step += 1;
        const progress = Math.min(step / STEPS, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(eased * parsed.target));
        if (step >= STEPS) clearInterval(interval);
      }, stepMs);
    }

    const node = spanRef.current;
    if (typeof IntersectionObserver === "undefined" || !node) {
      animate();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          animate();
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [parsed, durationMs, reducedMotion]);

  if (!parsed) {
    return <span>{value}</span>;
  }

  return (
    <span ref={spanRef}>
      {parsed.prefix}
      {reducedMotion ? parsed.target : display}
      {parsed.suffix}
    </span>
  );
}
