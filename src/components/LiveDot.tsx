interface LiveDotProps {
  tone?: 'emerald' | 'amber' | 'rose';
  label?: string;
}

const TONE_MAP = {
  emerald: {
    ping: 'bg-emerald-400',
    dot: 'bg-emerald-500',
    text: 'text-emerald-700 dark:text-emerald-400',
  },
  amber: {
    ping: 'bg-amber-400',
    dot: 'bg-amber-500',
    text: 'text-amber-700 dark:text-amber-400',
  },
  rose: {
    ping: 'bg-rose-400',
    dot: 'bg-rose-500',
    text: 'text-rose-700 dark:text-rose-400',
  },
};

export function LiveDot({ tone = 'emerald', label }: LiveDotProps) {
  const styles = TONE_MAP[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold select-none ${styles.text}`}
    >
      <span
        className="relative flex h-2 w-2 items-center justify-center"
        aria-hidden="true"
      >
        <span
          className={`absolute h-full w-full rounded-full opacity-75 motion-safe:animate-ping ${styles.ping}`}
        />
        <span
          className={`relative inline-flex h-1.5 w-1.5 rounded-full ${styles.dot}`}
        />
      </span>
      {label && <span>{label}</span>}
    </span>
  );
}
