import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  CheckCircle2,
  Code2,
  Copy,
  ExternalLink,
  KeyRound,
  Share2,
  Sparkles,
} from 'lucide-react';
import { AnimatedBadge } from '../components/AnimatedBadge';

interface GuidePageProps {
  onOpenSetup: () => void;
  onOpenAiSetup: () => void;
  onOpenAppsScript: () => void;
  onGoToDashboard: () => void;
}

export function GuidePage({
  onOpenSetup,
  onOpenAiSetup,
  onOpenAppsScript,
  onGoToDashboard,
}: GuidePageProps) {
  const [copiedOrigin, setCopiedOrigin] = useState(false);
  const currentOrigin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'http://localhost:5173';

  const handleCopyOrigin = async () => {
    await navigator.clipboard.writeText(currentOrigin);
    setCopiedOrigin(true);
    setTimeout(() => setCopiedOrigin(false), 1800);
  };

  const steps = [
    {
      num: '01',
      title: 'Create a Free Google Cloud Client ID (3 Minutes)',
      icon: KeyRound,
      color: 'text-amber-600 dark:text-amber-400',
      points: [
        '1. Create Project: Open console.cloud.google.com → click the top-left project dropdown → New Project → name it "Dr GForm" → click Create and select it.',
        '2. Enable 3 APIs: Go to APIs & Services → Library and enable Google Drive API, Google Forms API, and Google Sheets API.',
        '3. Consent Screen & Test Users: Go to OAuth consent screen (or Google Auth Platform → Audience), choose External in Testing mode, and add every @gmail.com you plan to link under Test users (up to 100 emails — avoids "Access blocked" errors and requires zero Google audit).',
        '4. Create Client ID: Go to Credentials → + Create Credentials → OAuth client ID → select Web application. Under Authorized JavaScript origins, add your exact app URL below (leave Authorized redirect URIs blank), click Create, and paste the Client ID into Dr. GForm.',
      ],
      showOriginBox: true,
      actionLabel: 'Open Client ID Wizard',
      onAction: onOpenSetup,
    },
    {
      num: '02',
      title: 'Link Multiple @gmail.com Accounts',
      icon: CheckCircle2,
      color: 'text-emerald-600 dark:text-emerald-400',
      points: [
        'Click "+ Link" in the left sidebar to connect your personal, exam-cell, and event Gmail accounts.',
        'Tokens stay strictly in your browser session for 1 hour. When a session expires, cached forms stay visible and a 1-click Reconnect button refreshes access.',
      ],
      actionLabel: 'Go to Dashboard',
      onAction: onGoToDashboard,
    },
    {
      num: '03',
      title: 'Share View-Only Progress with HOD / Principal',
      icon: Share2,
      color: 'text-teal-600 dark:text-teal-400',
      points: [
        'Click "HOD View-Only Sheet" in the sidebar to create a single summary Google Sheet.',
        'Share that Google Sheet as Viewer with your HOD or Principal—they see live counts without needing any Gmail passwords.',
      ],
    },
    {
      num: '04',
      title: 'Optional: AI Insights & Offline ~23 MB Fallback',
      icon: Sparkles,
      color: 'text-violet-600 dark:text-violet-400',
      points: [
        'Open AI Assistant in the sidebar and paste a free Google Gemini API key (or OpenAI / Groq).',
        'Recommended: Download the ~23 MB offline browser model once so Auto-Tag and Insights keep working even if Cloud AI hits rate limits.',
      ],
      actionLabel: 'Open AI Setup',
      onAction: onOpenAiSetup,
    },
    {
      num: '05',
      title: 'Optional: Scheduled Auto-Close & Daily Digests (Apps Script)',
      icon: Code2,
      color: 'text-rose-600 dark:text-rose-400',
      points: [
        'Where to paste: Click "Open Script Generator" to copy your custom Code.gs, then open script.google.com signed in as the Gmail account that owns the form.',
        'How to activate: Click New Project → paste into Code.gs → save (Ctrl+S) → select setupAutoCloseTrigger (or setupDailyDigestTrigger) in the top dropdown → click Run once and approve permissions.',
        'Verify: Check the Triggers (clock icon) in Apps Script—Google’s servers will close forms or email digests automatically even when your laptop is off.',
      ],
      actionLabel: 'Open Script Generator',
      onAction: onOpenAppsScript,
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
              <svg className="h-3.5 w-3.5" aria-hidden="true">
                <use href={`${import.meta.env.BASE_URL}icons.svg#documentation-icon`} />
              </svg>
              <span>Step-by-Step Setup Guide</span>
            </AnimatedBadge>
            <h1 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl dark:text-white">
              Up and running in under 5 minutes
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-stone-600 dark:text-zinc-400">
              Follow these simple steps to connect your institution’s Google
              Forms without any backend server or technical maintenance.
            </p>
            <a
              href="https://console.cloud.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
            >
              Open Google Cloud Console <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <div className="flex justify-center lg:col-span-4">
            <img
              src={`${import.meta.env.BASE_URL}illustrations/undraw_work-emails_3qkc.svg`}
              alt="Linking multiple Gmail accounts"
              className="animate-float-slow h-44 w-auto select-none"
            />
          </div>
        </div>
      </motion.section>

      <div className="space-y-4">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ y: -2 }}
              className="card-chai rounded-2xl border-l-4 border-l-emerald-500 p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-stone-100 font-mono text-xs font-bold text-stone-700 dark:bg-zinc-800 dark:text-zinc-200">
                    {step.num}
                  </span>
                  <Icon className={`h-5 w-5 ${step.color}`} />
                  <h2 className="text-base font-bold text-stone-900 dark:text-white">
                    {step.title}
                  </h2>
                </div>
                {step.actionLabel && step.onAction && (
                  <button
                    type="button"
                    onClick={step.onAction}
                    className="btn-asym bg-stone-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-stone-800 dark:bg-zinc-800 dark:hover:bg-zinc-700"
                  >
                    {step.actionLabel}
                  </button>
                )}
              </div>
              <ul className="mt-3 list-disc space-y-1.5 pl-9 text-xs leading-relaxed text-stone-600 dark:text-zinc-400">
                {step.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
              {'showOriginBox' in step && step.showOriginBox && (
                <div className="mt-4 ml-7 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-950/70">
                  <div>
                    <span className="text-[11px] font-semibold text-stone-500 dark:text-zinc-400">
                      Your Authorized JavaScript Origin:{' '}
                    </span>
                    <code className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                      {currentOrigin}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyOrigin}
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                  >
                    {copiedOrigin ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Copy Origin
                      </>
                    )}
                  </button>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
