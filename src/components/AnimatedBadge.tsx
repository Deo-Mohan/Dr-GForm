import type { ReactNode } from 'react';

export function AnimatedBadge({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-flex w-fit overflow-hidden rounded-full p-px select-none">
      <span
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 h-5 w-[320px] rounded-full bg-gradient-to-r from-transparent via-emerald-500 to-amber-500 motion-safe:animate-[dr-spin_4s_linear_infinite]"
        style={{ transform: 'translate(-50%, -50%)' }}
      />
      <span className="relative z-10 flex items-center gap-1.5 rounded-full border border-stone-200/80 bg-white/95 px-3.5 py-1 text-xs font-semibold text-stone-800 backdrop-blur-sm dark:border-zinc-700/70 dark:bg-zinc-900/95 dark:text-zinc-100">
        {children}
      </span>
    </span>
  );
}
