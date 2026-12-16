import { useEffect, useState } from 'react';

export function RotatingWord({
  words,
  interval = 2600,
  className = '',
}: {
  words: string[];
  interval?: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(
      () => setIndex((prev) => (prev + 1) % words.length),
      interval
    );
    return () => clearInterval(timer);
  }, [words.length, interval]);

  return (
    <span className="inline-grid justify-items-start text-left align-top">
      <span className="sr-only">{words[0]}</span>
      {words.map((word, idx) => (
        <span
          key={word}
          aria-hidden="true"
          className={`col-start-1 row-start-1 text-left transition-all duration-500 ease-out ${className}`}
          style={{
            opacity: idx === index ? 1 : 0,
            transform:
              idx === index
                ? 'none'
                : idx === (index + words.length - 1) % words.length
                ? 'translateY(-0.4em)'
                : 'translateY(0.4em)',
            filter: idx === index ? 'none' : 'blur(4px)',
          }}
        >
          {word}
        </span>
      ))}
    </span>
  );
}
