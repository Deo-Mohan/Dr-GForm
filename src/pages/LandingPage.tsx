import { motion } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  QrCode,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { AnimatedBadge } from '../components/AnimatedBadge';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { RotatingWord } from '../components/RotatingWord';

interface LandingPageProps {
  onGoToDashboard: () => void;
  onGoToGuide: () => void;
  onOpenTemplates: () => void;
}

export function LandingPage({
  onGoToDashboard,
  onGoToGuide,
  onOpenTemplates,
}: LandingPageProps) {
  const pillars = [
    {
      title: 'Multi-Account Control Room',
      desc: 'Aggregate personal, departmental, and event @gmail.com forms into one unified Grid or Table view—zero tab fatigue.',
      icon: BarChart3,
      accent: 'border-t-emerald-500 bg-gradient-to-br from-emerald-50/70 via-white to-white dark:from-emerald-500/10 dark:via-zinc-900 dark:to-zinc-900',
      iconBg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
    },
    {
      title: 'Exam-Day Ready Tools',
      desc: '1-click Open/Close toggles, Bulk Actions, 30s/60s Live Auto-Refresh, QR codes for classrooms, and executive PDF reports.',
      icon: QrCode,
      accent: 'border-t-amber-500 bg-gradient-to-br from-amber-50/70 via-white to-white dark:from-amber-500/10 dark:via-zinc-900 dark:to-zinc-900',
      iconBg: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    },
    {
      title: 'Dual AI + Privacy Shield',
      desc: 'Use Gemini/OpenAI or the ~23 MB offline browser model for instant feedback summaries—with automatic PII stripping.',
      icon: ShieldCheck,
      accent: 'border-t-violet-500 bg-gradient-to-br from-violet-50/70 via-white to-white dark:from-violet-500/10 dark:via-zinc-900 dark:to-zinc-900',
      iconBg: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Animated Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="card-chai rounded-3xl p-6 sm:p-10"
      >
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <AnimatedBadge>
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>Built for Schools, Colleges &amp; Event Teams</span>
            </AnimatedBadge>

            <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-stone-900 sm:text-4xl dark:text-white">
              One calm control room for all your{' '}
              <RotatingWord
                words={['Exams', 'Attendance', 'Feedback', 'Admissions']}
                className="text-emerald-600 dark:text-emerald-400"
              />{' '}
              Google Forms.
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
              Students and parents still fill familiar Google Forms—while
              teachers and coordinators get live counts, bulk controls,
              analytics, QR codes, and AI summaries across multiple{' '}
              <code className="rounded bg-amber-100/80 px-1.5 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-500/15 dark:text-amber-300">
                @gmail.com
              </code>{' '}
              accounts in one browser-only app.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={onGoToDashboard}
                className="btn-asym inline-flex items-center gap-2 bg-emerald-600 px-5 py-3 text-xs font-bold text-white shadow-sm shadow-emerald-600/25 hover:bg-emerald-500"
              >
                Open Dashboard <ArrowRight className="h-4 w-4" />
              </motion.button>
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={onOpenTemplates}
                className="btn-asym-mirror inline-flex items-center gap-2 border border-stone-300 bg-white px-5 py-3 text-xs font-semibold text-stone-800 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <Sparkles className="h-4 w-4 text-amber-500" />
                Browse 10+ Free Templates
              </motion.button>
              <button
                type="button"
                onClick={onGoToGuide}
                className="px-2 py-2 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
              >
                3-Min Setup Guide →
              </button>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex justify-center lg:col-span-5"
          >
            <img
              src={`${import.meta.env.BASE_URL}illustrations/undraw_organizing-work_gmo9.svg`}
              alt="Dr. GForm multi-account workspace illustration"
              className="animate-float-slow h-56 w-auto select-none drop-shadow-sm sm:h-64"
            />
          </motion.div>
        </div>

        {/* Animated Stat Strip */}
        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-stone-200/80 pt-6 sm:grid-cols-4 dark:border-zinc-800">
          <div>
            <div className="font-mono text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
              <AnimatedNumber value={100} suffix="%" />
            </div>
            <div className="text-xs font-medium text-stone-500 dark:text-zinc-400">
              Browser-Only Privacy
            </div>
          </div>
          <div>
            <div className="font-mono text-2xl font-extrabold text-stone-900 dark:text-white">
              <AnimatedNumber value={10} suffix="+" />
            </div>
            <div className="text-xs font-medium text-stone-500 dark:text-zinc-400">
              Free Built-In Templates
            </div>
          </div>
          <div>
            <div className="font-mono text-2xl font-extrabold text-amber-600 dark:text-amber-400">
              <AnimatedNumber value={23} suffix=" MB" />
            </div>
            <div className="text-xs font-medium text-stone-500 dark:text-zinc-400">
              Offline AI Fallback
            </div>
          </div>
          <div>
            <div className="font-mono text-2xl font-extrabold text-teal-600 dark:text-teal-400">
              $<AnimatedNumber value={0} />
            </div>
            <div className="text-xs font-medium text-stone-500 dark:text-zinc-400">
              Server &amp; Hosting Cost
            </div>
          </div>
        </div>
      </motion.section>

      {/* Scroll-Triggered Feature Pillars */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {pillars.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.08 }}
              whileHover={{ y: -4 }}
              className={`card-chai rounded-2xl border-t-2 p-6 ${item.accent}`}
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.iconBg}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-bold text-stone-900 dark:text-white">
                {item.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600 dark:text-zinc-400">
                {item.desc}
              </p>
            </motion.div>
          );
        })}
      </section>

      {/* Scroll-Triggered Quick Trust Banner */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.35 }}
        className="card-chai flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center"
      >
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" /> Zero Google CASA Audit Needed
          </div>
          <p className="text-xs text-stone-600 dark:text-zinc-400">
            Runs under your institution’s own Google Cloud Testing-mode project
            (up to 100 test users) — start in 3 minutes.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToDashboard}
          className="btn-asym shrink-0 bg-stone-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-stone-800 dark:bg-white dark:text-zinc-950"
        >
          Launch Control Room
        </button>
      </motion.section>
    </div>
  );
}
