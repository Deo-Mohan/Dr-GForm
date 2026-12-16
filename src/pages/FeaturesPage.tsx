import { motion } from 'motion/react';
import {
  CheckCircle2,
  CheckSquare,
  Code2,
  FileSpreadsheet,
  LayoutTemplate,
  Lock,
  Mail,
  MoonStar,
  Printer,
  QrCode,
  Share2,
  ShieldCheck,
  Sparkles,
  Tag,
  Timer,
} from 'lucide-react';
import { AnimatedBadge } from '../components/AnimatedBadge';
import PlugConnectedIcon from '../components/icons/plug-connected-icon';

interface FeaturesPageProps {
  onGoToDashboard: () => void;
  onOpenSetup: () => void;
}

const FEATURES = [
  {
    title: 'Multi-Account OAuth Linking',
    description:
      'Connect personal, departmental, exam-cell, and club @gmail.com accounts in one browser session—no logging out or switching Chrome profiles.',
    icon: PlugConnectedIcon,
    isCustomIcon: true,
    accent: 'border-t-emerald-500 bg-gradient-to-br from-emerald-50/70 via-white to-white dark:from-emerald-500/10 dark:via-zinc-900 dark:to-zinc-900',
    iconBg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
    badgeClass: 'border-emerald-200 bg-emerald-100/70 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
    badge: 'Core',
  },
  {
    title: 'One-Click Accepting Toggle',
    description:
      'Open or close Google Forms directly from the dashboard via Forms API setPublishSettings, with graceful fallback links for legacy forms.',
    icon: Lock,
    accent: 'border-t-rose-500 bg-gradient-to-br from-rose-50/70 via-white to-white dark:from-rose-500/10 dark:via-zinc-900 dark:to-zinc-900',
    iconBg: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
    badgeClass: 'border-rose-200 bg-rose-100/70 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
    badge: 'Control',
  },
  {
    title: 'Single & Merged CSV Export',
    description:
      'Download clean, UTF-8 BOM Excel-ready CSVs for any form—or merge multiple forms across accounts into one aligned spreadsheet.',
    icon: FileSpreadsheet,
    accent: 'border-t-teal-500 bg-gradient-to-br from-teal-50/70 via-white to-white dark:from-teal-500/10 dark:via-zinc-900 dark:to-zinc-900',
    iconBg: 'bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300',
    badgeClass: 'border-teal-200 bg-teal-100/70 text-teal-800 dark:border-teal-500/30 dark:bg-teal-500/15 dark:text-teal-300',
    badge: 'Exports',
  },
  {
    title: 'HOD / Principal Summary Sheet',
    description:
      'Push live form counts, statuses, and tags to a single Google Sheet you own, then share it view-only with your HOD without sharing Gmail passwords.',
    icon: Share2,
    accent: 'border-t-amber-500 bg-gradient-to-br from-amber-50/70 via-white to-white dark:from-amber-500/10 dark:via-zinc-900 dark:to-zinc-900',
    iconBg: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    badgeClass: 'border-amber-200 bg-amber-100/70 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
    badge: 'Sharing',
  },
  {
    title: 'Apps Script Automation',
    description:
      'Generate ready-to-paste Code.gs scripts for scheduled auto-closing and daily email digests running on Google’s servers for free.',
    icon: Code2,
    accent: 'border-t-violet-500 bg-gradient-to-br from-violet-50/70 via-white to-white dark:from-violet-500/10 dark:via-zinc-900 dark:to-zinc-900',
    iconBg: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
    badgeClass: 'border-violet-200 bg-violet-100/70 text-violet-800 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300',
    badge: 'Automation',
  },
  {
    title: 'Cloud AI + ~23 MB Offline Model',
    description:
      'Use Gemini, OpenAI, or Groq for deep feedback summaries and auto-tagging—with automatic failover to an offline ~23 MB browser model.',
    icon: Sparkles,
    accent: 'border-t-indigo-500 bg-gradient-to-br from-indigo-50/70 via-white to-white dark:from-indigo-500/10 dark:via-zinc-900 dark:to-zinc-900',
    iconBg: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
    badgeClass: 'border-indigo-200 bg-indigo-100/70 text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300',
    badge: 'AI',
  },
  {
    title: 'Smart Cross-Account Tagging',
    description:
      'Organize messy Drive folders with custom Subject, Class/Batch, and Semester tags plus instant JSON backup and restore.',
    icon: Tag,
    accent: 'border-t-sky-500 bg-gradient-to-br from-sky-50/70 via-white to-white dark:from-sky-500/10 dark:via-zinc-900 dark:to-zinc-900',
    iconBg: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
    badgeClass: 'border-sky-200 bg-sky-100/70 text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300',
    badge: 'Workflow',
  },
  {
    title: 'Automatic PII Privacy Shield',
    description:
      'Automatically strips student names, emails, phone numbers, and roll numbers before any Cloud AI analysis leaves your browser.',
    icon: ShieldCheck,
    accent: 'border-t-emerald-600 bg-gradient-to-br from-emerald-50/70 via-white to-white dark:from-emerald-500/10 dark:via-zinc-900 dark:to-zinc-900',
    iconBg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
    badgeClass: 'border-emerald-200 bg-emerald-100/70 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
    badge: 'Security',
  },
  {
    title: '10+ Free Templates & Visual Preview',
    description:
      'Preview Attendance, Exam, Feedback, PTM, Consent, and Event templates—then create a real Google Form in 1 click or share /copy templates.',
    icon: LayoutTemplate,
    accent: 'border-t-cyan-500 bg-gradient-to-br from-cyan-50/70 via-white to-white dark:from-cyan-500/10 dark:via-zinc-900 dark:to-zinc-900',
    iconBg: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300',
    badgeClass: 'border-cyan-200 bg-cyan-100/70 text-cyan-800 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-300',
    badge: 'Templates',
  },
  {
    title: 'Multi-Select Bulk Actions',
    description:
      'Select multiple forms across accounts to Bulk Close, Bulk Reopen, Bulk Tag, or Export Selected responses into one merged CSV.',
    icon: CheckSquare,
    accent: 'border-t-emerald-500 bg-gradient-to-br from-emerald-50/70 via-white to-white dark:from-emerald-500/10 dark:via-zinc-900 dark:to-zinc-900',
    iconBg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
    badgeClass: 'border-emerald-200 bg-emerald-100/70 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
    badge: 'Bulk Ops',
  },
  {
    title: 'QR Codes & In-App Response Drawer',
    description:
      'Generate downloadable 512px PNG QR codes for classrooms/events and search live submissions inside Dr. GForm without opening Sheets.',
    icon: QrCode,
    accent: 'border-t-pink-500 bg-gradient-to-br from-pink-50/70 via-white to-white dark:from-pink-500/10 dark:via-zinc-900 dark:to-zinc-900',
    iconBg: 'bg-pink-100 text-pink-700 dark:bg-pink-500/20 dark:text-pink-300',
    badgeClass: 'border-pink-200 bg-pink-100/70 text-pink-800 dark:border-pink-500/30 dark:bg-pink-500/15 dark:text-pink-300',
    badge: 'Classroom',
  },
  {
    title: 'Live Auto-Refresh, PDF & PWA',
    description:
      'Monitor live exams with 30s/60s auto-refresh, print executive PDF reports for Principals, and install Dr. GForm as a standalone app.',
    icon: Timer,
    accent: 'border-t-orange-500 bg-gradient-to-br from-orange-50/70 via-white to-white dark:from-orange-500/10 dark:via-zinc-900 dark:to-zinc-900',
    iconBg: 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300',
    badgeClass: 'border-orange-200 bg-orange-100/70 text-orange-800 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-300',
    badge: 'Exam Day',
  },
  {
    title: 'Light, Dark & Night Dim Mode',
    description:
      'Switch between crisp Light, obsidian Dark, and eye-friendly Dim Night mode that softens harsh whites, greens, reds, and blues.',
    icon: MoonStar,
    accent: 'border-t-indigo-500 bg-gradient-to-br from-indigo-50/70 via-white to-white dark:from-indigo-500/10 dark:via-zinc-900 dark:to-zinc-900',
    iconBg: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
    badgeClass: 'border-indigo-200 bg-indigo-100/70 text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300',
    badge: 'Comfort',
  },
  {
    title: 'Executive Print & PDF Reports',
    description:
      'Generate clean, formatted institutional summary reports in 1 click ready to print or save as PDF for management meetings.',
    icon: Printer,
    accent: 'border-t-stone-500 bg-gradient-to-br from-stone-100/80 via-white to-white dark:from-zinc-800/40 dark:via-zinc-900 dark:to-zinc-900',
    iconBg: 'bg-stone-200 text-stone-700 dark:bg-zinc-800 dark:text-zinc-300',
    badgeClass: 'border-stone-300 bg-stone-100 text-stone-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
    badge: 'Reports',
  },
];

export function FeaturesPage({
  onGoToDashboard,
  onOpenSetup,
}: FeaturesPageProps) {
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
              <span>Platform Capabilities</span>
            </AnimatedBadge>
            <h1 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl dark:text-white">
              Built for schools, colleges, and event teams
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
              Dr. GForm sits cleanly on top of Google Forms—students and parents
              fill familiar Google Forms while coordinators get a unified
              control room.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={onGoToDashboard}
                className="btn-asym bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-500"
              >
                Open Dashboard
              </motion.button>
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={onOpenSetup}
                className="btn-asym-mirror border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-stone-800 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              >
                Configure Client ID
              </motion.button>
            </div>
          </div>
          <div className="flex justify-center lg:col-span-4">
            <img
              src={`${import.meta.env.BASE_URL}illustrations/undraw_document-review_lfir.svg`}
              alt="Reviewing and managing Google Forms"
              className="animate-float-slow h-44 w-auto select-none"
            />
          </div>
        </div>
      </motion.section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {FEATURES.map((feat, idx) => {
          const IconComponent = feat.icon;
          return (
            <motion.div
              key={feat.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              whileHover={{ y: -3 }}
              className={`card-chai rounded-2xl border-t-2 p-5 ${feat.accent}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${feat.iconBg}`}
                >
                  {feat.isCustomIcon ? (
                    <PlugConnectedIcon size={20} />
                  ) : (
                    <IconComponent className="h-5 w-5" />
                  )}
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${feat.badgeClass}`}
                >
                  {feat.badge}
                </span>
              </div>
              <h2 className="mt-4 text-base font-bold text-stone-900 dark:text-white">
                {feat.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600 dark:text-zinc-400">
                {feat.description}
              </p>
            </motion.div>
          );
        })}
      </section>

      {/* Full Custom Institutional Setup Section */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="card-chai rounded-3xl border-t-2 border-t-amber-500 p-6 sm:p-8"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-stone-200/80 pb-5 sm:flex-row sm:items-center dark:border-zinc-800/80">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
              Full Custom Website
            </span>
            <h2 className="font-display mt-2.5 text-xl font-extrabold tracking-tight text-stone-900 sm:text-2xl dark:text-white">
              What You Get in a Full Custom Institutional Setup
            </h2>
          </div>
          <a
            href="mailto:krishnamohan813101@gmail.com?subject=Custom%20Dr.%20GForm%20Setup%20Inquiry"
            className="btn-asym inline-flex shrink-0 items-center gap-2 bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500"
          >
            <Mail className="h-4 w-4" />
            Request Custom Setup
          </a>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            {
              text: 'Custom school, college, or institute branding, logo, and dedicated domain hosting',
              box: 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-500/25 dark:bg-emerald-500/10',
              icon: 'text-emerald-600 dark:text-emerald-400',
            },
            {
              text: 'Role-based HOD, Principal, and Faculty portals with view-only & department permissions',
              box: 'border-sky-200 bg-sky-50/70 dark:border-sky-500/25 dark:bg-sky-500/10',
              icon: 'text-sky-600 dark:text-sky-400',
            },
            {
              text: 'Automated 24/7 scheduled exam form opening & closing without keeping a browser open',
              box: 'border-amber-200 bg-amber-50/70 dark:border-amber-500/25 dark:bg-amber-500/10',
              icon: 'text-amber-600 dark:text-amber-400',
            },
            {
              text: 'Automated WhatsApp & Email daily response digests for coordinators and management',
              box: 'border-violet-200 bg-violet-50/70 dark:border-violet-500/25 dark:bg-violet-500/10',
              icon: 'text-violet-600 dark:text-violet-400',
            },
            {
              text: 'Centralized encrypted database sync across all faculty & departmental Google accounts',
              box: 'border-rose-200 bg-rose-50/70 dark:border-rose-500/25 dark:bg-rose-500/10',
              icon: 'text-rose-600 dark:text-rose-400',
            },
            {
              text: 'Custom student/parent admission & attendance analytics with 1-click Excel/PDF reports',
              box: 'border-teal-200 bg-teal-50/70 dark:border-teal-500/25 dark:bg-teal-500/10',
              icon: 'text-teal-600 dark:text-teal-400',
            },
          ].map((item) => (
            <motion.div
              key={item.text}
              whileHover={{ y: -2 }}
              className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs font-medium text-stone-800 transition dark:text-zinc-200 ${item.box}`}
            >
              <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${item.icon}`} />
              <span className="leading-relaxed">{item.text}</span>
            </motion.div>
          ))}
        </div>

        <p className="mt-5 text-center text-xs font-semibold italic text-sky-600 dark:text-sky-400">
          ...and many more high-quality features that are really useful and make
          your management task easier.
        </p>
      </motion.section>
    </div>
  );
}
