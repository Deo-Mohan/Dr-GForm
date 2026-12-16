import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Sparkles,
} from 'lucide-react';
import { AnimatedBadge } from './AnimatedBadge';
import PlugConnectedIcon from './icons/plug-connected-icon';
import { RotatingWord } from './RotatingWord';

interface OnboardingGuideProps {
  hasClientId: boolean;
  accountCount: number;
  hasAiReady: boolean;
  onOpenSetup: () => void;
  onConnectAccount: () => void;
  onOpenAiSetup: () => void;
}

export function OnboardingGuide({
  hasClientId,
  accountCount,
  hasAiReady,
  onOpenSetup,
  onConnectAccount,
  onOpenAiSetup,
}: OnboardingGuideProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="card-chai rounded-3xl p-6 sm:p-8"
    >
      {/* Hero Banner with Illustration + RotatingWord + AnimatedBadge */}
      <div className="grid grid-cols-1 items-center gap-8 border-b border-stone-200/80 pb-7 lg:grid-cols-12 dark:border-zinc-800/80">
        <div className="space-y-4 lg:col-span-7">
          <AnimatedBadge>
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>Zero-Backend • Multi-Account Control Room</span>
          </AnimatedBadge>

          <h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-stone-900 sm:text-3xl dark:text-white">
            Manage all your{' '}
            <RotatingWord
              words={['Exams', 'Attendance', 'Feedback', 'Admissions']}
              className="text-emerald-600 dark:text-emerald-400"
            />{' '}
            forms in one calm workspace.
          </h2>

          <p className="max-w-xl text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
            Stop switching between personal, departmental, and event{' '}
            <code className="rounded bg-amber-100/80 px-1.5 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-500/15 dark:text-amber-300">
              @gmail.com
            </code>{' '}
            tabs. Aggregate live response counts, toggle form status, export
            merged CSVs, and summarize feedback—100% inside your browser.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={hasClientId ? onConnectAccount : onOpenSetup}
              className="btn-asym inline-flex items-center gap-2 bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-emerald-600/25 transition hover:bg-emerald-500"
            >
              {hasClientId ? (
                <>
                  <PlugConnectedIcon size={16} /> Link Google Account
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" /> Start 3-Min Setup
                </>
              )}
            </motion.button>

            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={onOpenAiSetup}
              className="btn-asym-mirror inline-flex items-center gap-2 border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-stone-800 transition hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <Sparkles className="h-4 w-4 text-amber-500" />
              Setup AI &amp; Offline Model
            </motion.button>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-5">
          <img
            src={`${import.meta.env.BASE_URL}illustrations/undraw_organizing-work_gmo9.svg`}
            alt="Organizing multiple Google Forms across accounts"
            className="animate-float-slow h-52 w-auto select-none drop-shadow-sm sm:h-60"
          />
        </div>
      </div>

      {/* 3-Step Launchpad Cards with Distinct Color Accents */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Step 1 — Amber Accent */}
        <motion.div
          whileHover={{ y: -3 }}
          transition={{ duration: 0.2 }}
          className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
            hasClientId
              ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-500/40 dark:bg-emerald-500/10'
              : 'border-amber-200 bg-amber-50/50 dark:border-amber-500/25 dark:bg-amber-500/5'
          }`}
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-xs font-bold text-white shadow-xs">
                1
              </span>
              {hasClientId ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Ready
                </span>
              ) : (
                <KeyRound className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              )}
            </div>
            <h3 className="text-sm font-bold text-stone-900 dark:text-white">
              Add Google Client ID
            </h3>
            <p className="text-xs leading-relaxed text-stone-600 dark:text-zinc-400">
              Create a free Google Cloud Web Client ID in Testing mode (no
              Google audit needed for up to 100 users).
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSetup}
            className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-stone-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-stone-800 dark:bg-zinc-800 dark:hover:bg-zinc-700"
          >
            {hasClientId ? 'Update Client ID' : 'Open Setup Wizard'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </motion.div>

        {/* Step 2 — Emerald Accent */}
        <motion.div
          whileHover={{ y: -3 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col justify-between rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 transition dark:border-emerald-500/25 dark:bg-emerald-500/5"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-xs font-bold text-white shadow-xs">
                2
              </span>
              {accountCount > 0 && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {accountCount} linked
                </span>
              )}
            </div>
            <h3 className="text-sm font-bold text-stone-900 dark:text-white">
              Link Gmail Accounts
            </h3>
            <p className="text-xs leading-relaxed text-stone-600 dark:text-zinc-400">
              Connect personal, exam-cell, or club accounts once to pull live
              response counts and statuses.
            </p>
          </div>
          <button
            type="button"
            onClick={onConnectAccount}
            className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-500"
          >
            <PlugConnectedIcon size={15} /> Link Google Account
          </button>
        </motion.div>

        {/* Step 3 — Violet Accent */}
        <motion.div
          whileHover={{ y: -3 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col justify-between rounded-2xl border border-violet-200 bg-violet-50/50 p-4 transition dark:border-violet-500/25 dark:bg-violet-500/5"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-violet-600 text-xs font-bold text-white shadow-xs">
                3
              </span>
              <span className="rounded-md bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                {hasAiReady ? 'Enabled' : 'Optional'}
              </span>
            </div>
            <h3 className="text-sm font-bold text-stone-900 dark:text-white">
              Enable AI Insights
            </h3>
            <p className="text-xs leading-relaxed text-stone-600 dark:text-zinc-400">
              Download the ~23 MB offline model as a zero-cost fallback or
              connect Gemini / ChatGPT.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAiSetup}
            className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-violet-300 bg-white px-3 py-2 text-xs font-semibold text-violet-800 transition hover:bg-violet-50 dark:border-violet-500/30 dark:bg-zinc-900 dark:text-violet-200 dark:hover:bg-zinc-800"
          >
            <Sparkles className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
            {hasAiReady ? 'Configure AI' : 'Setup AI Assistant'}
          </button>
        </motion.div>
      </div>
    </motion.section>
  );
}
