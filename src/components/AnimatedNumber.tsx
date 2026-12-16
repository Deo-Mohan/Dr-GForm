import { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  suffix?: string;
  className?: string;
}

export function AnimatedNumber({
  value,
  duration = 750,
  suffix = '',
  className = '',
}: AnimatedNumberProps) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [displayValue, setDisplayValue] = useState(value);
  const previousRef = useRef(0);

  useEffect(() => {
    if (prefersReduced) {
      previousRef.current = value;
      return;
    }

    const from = previousRef.current;
    const to = value;
    if (from === to) {
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Smooth ease-out cubic deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + (to - from) * eased);
      setDisplayValue(current);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        previousRef.current = to;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      previousRef.current = to;
    };
  }, [value, duration, prefersReduced]);

  const shown = prefersReduced ? value : displayValue;

  return (
    <span className={`tabular-nums ${className}`}>
      {shown.toLocaleString()}
      {suffix}
    </span>
  );
}
