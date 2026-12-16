import { motion } from 'motion/react';
import {
  Code2,
  ExternalLink,
  Mail,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { AnimatedBadge } from '../components/AnimatedBadge';

const GithubBrandIcon = () => (
  <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
    />
  </svg>
);

const LinkedinBrandIcon = () => (
  <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);

export function DevelopersPage() {
  const stack = [
    {
      label: 'React 19 + TypeScript',
      tone: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    },
    {
      label: 'Tailwind CSS v4',
      tone: 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/30',
    },
    {
      label: 'Motion Animations',
      tone: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    },
    {
      label: 'Google Identity Services',
      tone: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
    },
    {
      label: 'Drive, Forms & Sheets APIs',
      tone: 'bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30',
    },
    {
      label: 'Transformers.js (ONNX)',
      tone: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
    },
  ];

  const highlights = [
    {
      title: 'Zero-Backend Architecture',
      desc: 'Direct browser-to-Google API calls with rate-limit pacing and exponential backoff.',
      accent: 'border-t-emerald-500 bg-gradient-to-br from-emerald-50/70 via-white to-white dark:from-emerald-500/10 dark:via-zinc-900 dark:to-zinc-900',
      iconColor: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      title: 'Dual AI Engine',
      desc: 'Cloud AI (Gemini / OpenAI / Groq) with automatic ~23 MB offline ONNX failover.',
      accent: 'border-t-amber-500 bg-gradient-to-br from-amber-50/70 via-white to-white dark:from-amber-500/10 dark:via-zinc-900 dark:to-zinc-900',
      iconColor: 'text-amber-600 dark:text-amber-400',
    },
    {
      title: 'Provenance & Security',
      desc: 'Strict CSP, session-only tokens, PII stripping, and zero-width watermarking.',
      accent: 'border-t-violet-500 bg-gradient-to-br from-violet-50/70 via-white to-white dark:from-violet-500/10 dark:via-zinc-900 dark:to-zinc-900',
      iconColor: 'text-violet-600 dark:text-violet-400',
    },
  ];

  return (
    <div className="space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="card-chai rounded-3xl p-6 sm:p-8"
      >
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative shrink-0 self-start">
              <div className="rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-amber-500 p-0.5 shadow-md">
                <img
                  src={`${import.meta.env.BASE_URL}illustrations/krishna-avatar.jpg`}
                  alt="Krishna Mohan Kumar"
                  className="h-24 w-24 rounded-[14px] object-cover"
                />
              </div>
              <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                Architect
              </span>
            </div>

            <div className="space-y-2">
              <AnimatedBadge>
                <svg className="h-3.5 w-3.5" aria-hidden="true">
                  <use href={`${import.meta.env.BASE_URL}icons.svg#social-icon`} />
                </svg>
                <span>Creator &amp; Lead Engineer</span>
              </AnimatedBadge>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl dark:text-white">
                Krishna Mohan Kumar
              </h1>
              <p className="max-w-xl text-xs leading-relaxed text-stone-600 dark:text-zinc-400">
                Built Dr. GForm to eliminate Google Forms tab fatigue for
                schools, colleges, exam coordinators, and student teams—with zero
                server costs and complete browser-side privacy.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 sm:flex-col sm:items-end">
            <div className="flex gap-2">
              <a
                href="https://github.com/Deo-Mohan"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative inline-flex items-center gap-1.5 overflow-hidden rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 transition-colors duration-300 hover:border-[#24292e] hover:text-white dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-white dark:hover:text-zinc-950"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 translate-y-full bg-[#24292e] transition-transform duration-300 ease-out group-hover:translate-y-0 dark:bg-white"
                />
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <GithubBrandIcon />
                  <span>GitHub</span>
                  <ExternalLink className="h-3 w-3 opacity-70" />
                </span>
              </a>
              <a
                href="https://www.linkedin.com/in/krishna-mohan-kumar/"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative inline-flex items-center gap-1.5 overflow-hidden rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 transition-colors duration-300 hover:border-[#0A66C2] hover:text-white dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-[#0A66C2] dark:hover:text-white"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 translate-y-full bg-[#0A66C2] transition-transform duration-300 ease-out group-hover:translate-y-0"
                />
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <LinkedinBrandIcon />
                  <span>LinkedIn</span>
                  <ExternalLink className="h-3 w-3 opacity-70" />
                </span>
              </a>
            </div>
            <a
              href="mailto:krishnamohan813101@gmail.com?subject=Custom%20Dr.%20GForm%20Setup"
              className="btn-asym inline-flex items-center gap-1.5 bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-500"
            >
              <Mail className="h-3.5 w-3.5" /> Contact for Custom Setup
            </a>
          </div>
        </div>
      </motion.section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {highlights.map((h, idx) => (
          <motion.div
            key={h.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            whileHover={{ y: -3 }}
            className={`card-chai rounded-2xl border-t-2 p-5 ${h.accent}`}
          >
            <Terminal className={`h-4 w-4 ${h.iconColor}`} />
            <h2 className="mt-2.5 text-sm font-bold text-stone-900 dark:text-white">
              {h.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-zinc-400">
              {h.desc}
            </p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="card-chai rounded-2xl p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-stone-900 dark:text-white">
            <Code2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            Technology Stack
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {stack.map((s) => (
              <span
                key={s.label}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${s.tone}`}
              >
                {s.label}
              </span>
            ))}
          </div>
        </div>

        <div className="card-chai rounded-2xl p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-stone-900 dark:text-white">
            <Sparkles className="h-4 w-4 text-amber-500" />
            Custom Institutional Setup
          </div>
          <p className="mt-2 text-xs leading-relaxed text-stone-600 dark:text-zinc-400">
            Want a dedicated branded portal for your school, college, or
            coaching institute—with custom workflows, WhatsApp/Email digests, or
            hosted multi-teacher workspaces? Reach out at{' '}
            <a
              href="mailto:krishnamohan813101@gmail.com"
              className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
            >
              krishnamohan813101@gmail.com
            </a>
            .
          </p>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-stone-500 dark:text-zinc-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            Protected by build-time provenance &amp; steganographic watermarking
          </div>
        </div>
      </div>
    </div>
  );
}
