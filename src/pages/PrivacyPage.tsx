import { motion } from 'motion/react';
import {
  CheckCircle2,
  Database,
  EyeOff,
  HardDrive,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { AnimatedBadge } from '../components/AnimatedBadge';

export function PrivacyPage() {
  const pillars = [
    {
      title: 'Zero Central Server or Database',
      icon: HardDrive,
      accent: 'border-t-emerald-500 bg-gradient-to-br from-emerald-50/70 via-white to-white dark:from-emerald-500/10 dark:via-zinc-900 dark:to-zinc-900',
      iconBg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
      body: 'Dr. GForm is a 100% static browser application. Your Google Drive files, Form titles, response counts, and form answers never pass through or get stored on any third-party backend operated by us.',
    },
    {
      title: 'Session-Only OAuth & AI Keys',
      icon: Lock,
      accent: 'border-t-amber-500 bg-gradient-to-br from-amber-50/70 via-white to-white dark:from-amber-500/10 dark:via-zinc-900 dark:to-zinc-900',
      iconBg: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
      body: 'Google OAuth access tokens and Cloud AI API keys are stored strictly in browser sessionStorage and automatically vanish when you close your tab or click "Clear Local Data".',
    },
    {
      title: 'Automatic PII Stripping Before AI',
      icon: EyeOff,
      accent: 'border-t-teal-500 bg-gradient-to-br from-teal-50/70 via-white to-white dark:from-teal-500/10 dark:via-zinc-900 dark:to-zinc-900',
      iconBg: 'bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300',
      body: 'When you run AI Insights, our client-side Privacy Shield automatically skips sensitive columns (Name, Email, Phone, Roll Number, Aadhaar, Address) and masks inline email/phone patterns before sending text to Cloud AI.',
    },
    {
      title: 'Offline ~23 MB Local Model Option',
      icon: ShieldCheck,
      accent: 'border-t-violet-500 bg-gradient-to-br from-violet-50/70 via-white to-white dark:from-violet-500/10 dark:via-zinc-900 dark:to-zinc-900',
      iconBg: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
      body: 'If you choose the downloadable ~23 MB browser ML model, all embeddings and classifications run completely offline inside your browser’s WebAssembly/ONNX runtime.',
    },
  ];

  const storageBreakdown = [
    {
      where: 'sessionStorage',
      what: 'Google OAuth access tokens & AI API keys',
      lifetime: 'Cleared automatically when browser tab closes',
    },
    {
      where: 'localStorage',
      what: 'Custom tags, cached form titles/counts, Google Client ID',
      lifetime: 'Persisted locally; wipe anytime via "Clear Local Data"',
    },
    {
      where: 'Our Servers',
      what: 'Nothing — zero backend servers or databases',
      lifetime: 'N/A (100% client-side)',
    },
  ];

  return (
    <div className="space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="card-chai rounded-3xl p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <AnimatedBadge>
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>Privacy &amp; Security Architecture</span>
            </AnimatedBadge>
            <h1 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl dark:text-white">
              Your data never leaves your browser
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
              Built specifically so teachers and institutions can manage
              sensitive exam and student registration forms with complete
              confidence.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" /> Strict CSP Enabled
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-teal-800 dark:border-teal-500/30 dark:bg-teal-500/15 dark:text-teal-300">
                <CheckCircle2 className="h-3.5 w-3.5" /> 1-Click Shared-PC Wipe
              </span>
            </div>
          </div>
          <div className="flex justify-center lg:col-span-4">
            <img
              src={`${import.meta.env.BASE_URL}illustrations/undraw_protection-enabled_pve7.svg`}
              alt="Privacy protection enabled illustration"
              className="animate-float-slow h-44 w-auto select-none"
            />
          </div>
        </div>
      </motion.section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {pillars.map((p, idx) => {
          const Icon = p.icon;
          return (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ y: -3 }}
              className={`card-chai rounded-2xl border-t-2 p-5 ${p.accent}`}
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${p.iconBg}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-3.5 text-base font-bold text-stone-900 dark:text-white">
                {p.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600 dark:text-zinc-400">
                {p.body}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Where Data Lives Breakdown */}
      <section className="card-chai rounded-2xl p-6">
        <div className="flex items-center gap-2 text-sm font-bold text-stone-900 dark:text-white">
          <Database className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          Exact Browser Storage Breakdown
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {storageBreakdown.map((item) => (
            <div
              key={item.where}
              className="rounded-xl border border-stone-200/80 bg-stone-50/70 p-4 text-xs dark:border-zinc-800 dark:bg-zinc-950/60"
            >
              <div className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                {item.where}
              </div>
              <div className="mt-1.5 font-semibold text-stone-900 dark:text-white">
                {item.what}
              </div>
              <div className="mt-1 text-[11px] text-stone-500 dark:text-zinc-400">
                {item.lifetime}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
