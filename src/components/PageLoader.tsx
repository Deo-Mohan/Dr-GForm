import { AnimatePresence, motion } from 'motion/react';
import { BrandLogo } from './BrandLogo';

interface PageLoaderProps {
  visible: boolean;
}

export function PageLoader({ visible }: PageLoaderProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="dr-gform-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35, ease: 'easeOut' } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FAF9F6] dark:bg-zinc-950"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="flex flex-col items-center gap-4"
          >
            <div className="relative">
              <span className="absolute -inset-2 animate-ping rounded-2xl bg-emerald-500/20" />
              <div className="relative">
                <BrandLogo size="lg" />
              </div>
            </div>

            <div className="text-center">
              <div className="font-display text-xl font-extrabold tracking-tight text-stone-900 dark:text-white">
                Dr. GForm
              </div>
              <div className="mt-0.5 text-xs font-medium text-stone-500 dark:text-zinc-400">
                Loading Control Room...
              </div>
            </div>

            <div className="h-1.5 w-44 overflow-hidden rounded-full bg-stone-200 dark:bg-zinc-800">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-500"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
