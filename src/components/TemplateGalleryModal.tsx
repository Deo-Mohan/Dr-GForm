import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  Bus,
  CalendarHeart,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Eye,
  FilePlus2,
  FolderGit2,
  GraduationCap,
  LayoutTemplate,
  MessageSquareHeart,
  Plus,
  Shirt,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { TemplateQuestionSpec } from '../lib/googleApi';
import type { CustomTemplateLink, LinkedAccount } from '../types/gform';

interface TemplatePreset {
  id: string;
  name: string;
  category: string;
  group: 'Classroom & Exams' | 'Events & Clubs' | 'Admin & Parents';
  icon: LucideIcon;
  iconBg: string;
  accentBar: string;
  badgeClass: string;
  description: string;
  questions: TemplateQuestionSpec[];
}

const BUILTIN_PRESETS: TemplatePreset[] = [
  {
    id: 'preset-attendance',
    name: 'Daily Class Attendance',
    category: 'Attendance',
    group: 'Classroom & Exams',
    icon: UserCheck,
    iconBg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
    accentBar: 'bg-emerald-500',
    badgeClass:
      'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
    description: 'Quick roll-call form for lectures, labs, or workshops.',
    questions: [
      { title: 'Student Full Name', type: 'SHORT_TEXT', required: true },
      { title: 'Roll Number / ID', type: 'SHORT_TEXT', required: true },
      {
        title: 'Attendance Status',
        type: 'RADIO',
        required: true,
        options: ['Present', 'Late', 'Excused'],
      },
    ],
  },
  {
    id: 'preset-exam',
    name: 'Exam / Quiz Registration',
    category: 'Exam',
    group: 'Classroom & Exams',
    icon: GraduationCap,
    iconBg: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
    accentBar: 'bg-rose-500',
    badgeClass:
      'bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300',
    description: 'Collect candidate roll numbers, subject codes, and batch.',
    questions: [
      { title: 'Candidate Full Name', type: 'SHORT_TEXT', required: true },
      { title: 'Enrollment / Roll Number', type: 'SHORT_TEXT', required: true },
      {
        title: 'Semester / Batch',
        type: 'RADIO',
        required: true,
        options: ['Sem 1–2', 'Sem 3–4', 'Sem 5–6', 'Sem 7–8'],
      },
      { title: 'Subject Code(s)', type: 'SHORT_TEXT', required: true },
    ],
  },
  {
    id: 'preset-feedback',
    name: 'Course & Faculty Feedback',
    category: 'Feedback',
    group: 'Classroom & Exams',
    icon: MessageSquareHeart,
    iconBg: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    accentBar: 'bg-amber-500',
    badgeClass:
      'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
    description: 'Anonymous student ratings and open-ended suggestions.',
    questions: [
      {
        title: 'Overall Teaching & Clarity',
        type: 'RADIO',
        required: true,
        options: [
          '5 - Excellent',
          '4 - Good',
          '3 - Average',
          '2 - Fair',
          '1 - Needs Improvement',
        ],
      },
      { title: 'What worked well in this course?', type: 'PARAGRAPH' },
      { title: 'Suggestions for improvement', type: 'PARAGRAPH' },
    ],
  },
  {
    id: 'preset-registration',
    name: 'College Event / Fest Registration',
    category: 'Event',
    group: 'Events & Clubs',
    icon: CalendarHeart,
    iconBg: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
    accentBar: 'bg-sky-500',
    badgeClass:
      'bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300',
    description: 'Standard participant registration with contact & college.',
    questions: [
      { title: 'Participant Full Name', type: 'SHORT_TEXT', required: true },
      { title: 'Email Address', type: 'SHORT_TEXT', required: true },
      { title: 'Phone / WhatsApp Number', type: 'SHORT_TEXT', required: true },
      { title: 'College / Department', type: 'SHORT_TEXT', required: true },
    ],
  },
  {
    id: 'preset-ptm',
    name: 'Parent-Teacher Meeting (PTM)',
    category: 'PTM',
    group: 'Admin & Parents',
    icon: Users,
    iconBg: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
    accentBar: 'bg-violet-500',
    badgeClass:
      'bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300',
    description: 'Let parents pick a time slot and note discussion topics.',
    questions: [
      { title: 'Student Name & Class', type: 'SHORT_TEXT', required: true },
      { title: 'Parent Name & Phone', type: 'SHORT_TEXT', required: true },
      {
        title: 'Preferred Time Slot',
        type: 'RADIO',
        required: true,
        options: ['10:00 – 11:00 AM', '11:00 – 12:00 PM', '2:00 – 3:00 PM'],
      },
      { title: 'Topics to discuss (optional)', type: 'PARAGRAPH' },
    ],
  },
  {
    id: 'preset-assignment',
    name: 'Assignment / Project Submission',
    category: 'Assignment',
    group: 'Classroom & Exams',
    icon: FolderGit2,
    iconBg: 'bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300',
    accentBar: 'bg-teal-500',
    badgeClass:
      'bg-teal-100 text-teal-800 dark:bg-teal-500/15 dark:text-teal-300',
    description: 'Collect GitHub/Drive links and project summaries cleanly.',
    questions: [
      { title: 'Student Name & Roll No.', type: 'SHORT_TEXT', required: true },
      { title: 'Project / Assignment Title', type: 'SHORT_TEXT', required: true },
      { title: 'Google Drive / GitHub Link', type: 'SHORT_TEXT', required: true },
      { title: 'Brief Summary / Notes', type: 'PARAGRAPH' },
    ],
  },
  {
    id: 'preset-exit-ticket',
    name: 'Exit Ticket (3-2-1 Check-In)',
    category: 'Classroom',
    group: 'Classroom & Exams',
    icon: ClipboardCheck,
    iconBg: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
    accentBar: 'bg-indigo-500',
    badgeClass:
      'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/15 dark:text-indigo-300',
    description: 'End-of-class comprehension check (3-2-1 reflection).',
    questions: [
      { title: 'Student Name', type: 'SHORT_TEXT', required: true },
      {
        title: 'How well did you understand today’s topic?',
        type: 'RADIO',
        required: true,
        options: ['4 - Very Clear', '3 - Mostly Clear', '2 - Need Review', '1 - Confused'],
      },
      { title: 'Write 2 key takeaways & 1 question you still have', type: 'PARAGRAPH', required: true },
    ],
  },
  {
    id: 'preset-field-trip',
    name: 'Field Trip / Tour Consent',
    category: 'Consent',
    group: 'Admin & Parents',
    icon: Bus,
    iconBg: 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300',
    accentBar: 'bg-orange-500',
    badgeClass:
      'bg-orange-100 text-orange-800 dark:bg-orange-500/15 dark:text-orange-300',
    description: 'Digital parent permission slip with emergency contact.',
    questions: [
      { title: 'Student Full Name & Class', type: 'SHORT_TEXT', required: true },
      { title: 'Parent / Guardian Name', type: 'SHORT_TEXT', required: true },
      { title: 'Emergency Contact Number', type: 'SHORT_TEXT', required: true },
      {
        title: 'Permission Granted?',
        type: 'RADIO',
        required: true,
        options: ['Yes, I approve participation', 'No'],
      },
      { title: 'Medical / Allergy Notes (if any)', type: 'PARAGRAPH' },
    ],
  },
  {
    id: 'preset-tshirt',
    name: 'Jersey / T-Shirt Size Sign-Up',
    category: 'Sports & Clubs',
    group: 'Events & Clubs',
    icon: Shirt,
    iconBg: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300',
    accentBar: 'bg-cyan-500',
    badgeClass:
      'bg-cyan-100 text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-300',
    description: 'Collect uniform, jersey, or fest T-shirt sizes & numbers.',
    questions: [
      { title: 'Player / Member Name', type: 'SHORT_TEXT', required: true },
      { title: 'Department / Team', type: 'SHORT_TEXT', required: true },
      {
        title: 'T-Shirt Size',
        type: 'RADIO',
        required: true,
        options: ['S', 'M', 'L', 'XL', 'XXL'],
      },
      { title: 'Preferred Jersey Name / Number', type: 'SHORT_TEXT' },
    ],
  },
  {
    id: 'preset-event-feedback',
    name: 'Post-Event Feedback Survey',
    category: 'Event',
    group: 'Events & Clubs',
    icon: Award,
    iconBg: 'bg-pink-100 text-pink-700 dark:bg-pink-500/20 dark:text-pink-300',
    accentBar: 'bg-pink-500',
    badgeClass:
      'bg-pink-100 text-pink-800 dark:bg-pink-500/15 dark:text-pink-300',
    description: 'Gather attendee ratings and testimonials after any event.',
    questions: [
      {
        title: 'Overall Event Experience',
        type: 'RADIO',
        required: true,
        options: ['5 - Outstanding', '4 - Great', '3 - Good', '2 - Fair', '1 - Poor'],
      },
      { title: 'Favorite session or activity', type: 'SHORT_TEXT' },
      { title: 'What should we improve next year?', type: 'PARAGRAPH' },
    ],
  },
];

interface TemplateGalleryModalProps {
  isOpen: boolean;
  accounts: LinkedAccount[];
  customTemplates: CustomTemplateLink[];
  isCreating: boolean;
  onCreateFromPreset: (
    accountEmail: string,
    title: string,
    description: string,
    questions: TemplateQuestionSpec[]
  ) => Promise<void>;
  onAddCustomTemplate: (tpl: CustomTemplateLink) => void;
  onDeleteCustomTemplate: (id: string) => void;
  onClose: () => void;
}

export function TemplateGalleryModal({
  isOpen,
  accounts,
  customTemplates,
  isCreating,
  onCreateFromPreset,
  onAddCustomTemplate,
  onDeleteCustomTemplate,
  onClose,
}: TemplateGalleryModalProps) {
  const activeAccounts = accounts.filter(
    (a) => a.status === 'active' && Boolean(a.accessToken)
  );
  const [tab, setTab] = useState<'instant' | 'links'>('instant');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [selectedPresetId, setSelectedPresetId] = useState(BUILTIN_PRESETS[0].id);
  const [formTitle, setFormTitle] = useState(BUILTIN_PRESETS[0].name);
  const [selectedEmail, setSelectedEmail] = useState(
    activeAccounts[0]?.email ?? ''
  );

  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newDesc, setNewDesc] = useState('');

  if (!isOpen) return null;

  const categories = [
    'All',
    'Classroom & Exams',
    'Events & Clubs',
    'Admin & Parents',
  ] as const;
  const visiblePresets =
    categoryFilter === 'All'
      ? BUILTIN_PRESETS
      : BUILTIN_PRESETS.filter((p) => p.group === categoryFilter);

  const activePreset =
    BUILTIN_PRESETS.find((p) => p.id === selectedPresetId) ?? BUILTIN_PRESETS[0];
  const effectiveEmail =
    activeAccounts.find((a) => a.email === selectedEmail)?.email ??
    activeAccounts[0]?.email ??
    '';

  const handleCreateInstant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveEmail) return;
    await onCreateFromPreset(
      effectiveEmail,
      formTitle.trim() || activePreset.name,
      activePreset.description,
      activePreset.questions
    );
    onClose();
  };

  const handleSaveCustomLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) return;
    onAddCustomTemplate({
      id: `tpl-${Date.now()}`,
      title: newTitle.trim(),
      description: newDesc.trim() || 'Custom Google Form template link',
      url: newUrl.trim(),
      category: 'Custom',
    });
    setNewTitle('');
    setNewUrl('');
    setNewDesc('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-sm dark:bg-black/75">
      <div className="animate-modal-pop max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
              <LayoutTemplate className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-stone-900 dark:text-white">
                Form Templates &amp; Visual Preview
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400">
                Preview structure outside and create a ready-to-share Google Form in 1 click
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6 text-xs">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setTab('instant')}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 font-semibold transition ${
                tab === 'instant'
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-200'
                  : 'border-stone-200 bg-stone-50 text-stone-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              Free Form Templates ({BUILTIN_PRESETS.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('links')}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 font-semibold transition ${
                tab === 'links'
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-200'
                  : 'border-stone-200 bg-stone-50 text-stone-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
              }`}
            >
              <LayoutTemplate className="h-4 w-4" />
              Community &amp; Custom Links ({customTemplates.length})
            </button>
          </div>

          {tab === 'instant' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      categoryFilter === cat
                        ? 'bg-stone-900 text-white dark:bg-white dark:text-zinc-950'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-zinc-800 dark:text-zinc-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
              {/* Left: Clean Icon-Rich Template Cards */}
              <div className="grid max-h-[460px] auto-rows-max grid-cols-1 content-start gap-3 overflow-y-auto pr-1.5 sm:grid-cols-2 lg:col-span-7">
                {visiblePresets.map((preset) => {
                  const isSelected = selectedPresetId === preset.id;
                  const PresetIcon = preset.icon;
                  return (
                    <motion.button
                      key={preset.id}
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => {
                        setSelectedPresetId(preset.id);
                        setFormTitle(preset.name);
                      }}
                      className={`group flex flex-col overflow-hidden rounded-xl border text-left transition ${
                        isSelected
                          ? 'border-emerald-600 bg-emerald-50/50 ring-2 ring-emerald-500/20 dark:border-emerald-500 dark:bg-emerald-500/10'
                          : 'border-stone-200 bg-white hover:border-stone-300 hover:shadow-xs dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-zinc-700'
                      }`}
                    >
                      <div className={`h-1.5 w-full shrink-0 ${preset.accentBar}`} />
                      <div className="flex flex-1 items-start gap-3 p-3.5">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${preset.iconBg}`}
                        >
                          <PresetIcon className="h-4.5 w-4.5" />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${preset.badgeClass}`}
                            >
                              {preset.category}
                            </span>
                            {isSelected ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <span className="font-mono text-[10px] text-stone-400 dark:text-zinc-500">
                                {preset.questions.length} Qs
                              </span>
                            )}
                          </div>
                          <div className="text-[13px] font-bold text-stone-900 dark:text-white">
                            {preset.name}
                          </div>
                          <p className="text-[11px] leading-snug text-stone-500 dark:text-zinc-400">
                            {preset.description}
                          </p>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Right: Live Selected Template Preview + Create Form */}
              <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-stone-200 bg-stone-50/70 p-4 lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-950/70">
                <div className="space-y-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                    <Eye className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    Live Template Preview
                  </div>

                  <motion.div
                    key={activePreset.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden rounded-xl border border-stone-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    <div className={`h-2 w-full ${activePreset.accentBar}`} />
                    <div className="space-y-2.5 p-3.5">
                      <div className="text-sm font-bold text-stone-900 dark:text-white">
                        {formTitle || activePreset.name}
                      </div>
                      <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                        {activePreset.description}
                      </p>
                      <div className="space-y-2 border-t border-stone-100 pt-2.5 dark:border-zinc-800">
                        {activePreset.questions.map((q, i) => (
                          <div
                            key={q.title}
                            className="rounded-lg border border-stone-100 bg-stone-50/70 p-2 dark:border-zinc-800 dark:bg-zinc-950/60"
                          >
                            <div className="font-medium text-stone-800 dark:text-zinc-200">
                              {i + 1}. {q.title}{' '}
                              {q.required && (
                                <span className="text-rose-500">*</span>
                              )}
                            </div>
                            {q.options ? (
                              <div className="mt-1 flex flex-wrap gap-1">
                                {q.options.slice(0, 3).map((opt) => (
                                  <span
                                    key={opt}
                                    className="rounded bg-white px-1.5 py-0.5 text-[10px] text-stone-500 dark:bg-zinc-800 dark:text-zinc-400"
                                  >
                                    ○ {opt}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <div className="mt-1 h-2 w-2/3 rounded bg-stone-200/70 dark:bg-zinc-800" />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </div>

                {activeAccounts.length === 0 ? (
                  <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-[11px] text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                    Link at least one Google account in the sidebar to create
                    this form directly in your Drive.
                  </div>
                ) : (
                  <form onSubmit={handleCreateInstant} className="space-y-3">
                    <div>
                      <label className="mb-1 block font-medium text-stone-700 dark:text-zinc-300">
                        Form Title
                      </label>
                      <input
                        type="text"
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                        required
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium text-stone-700 dark:text-zinc-300">
                        Create in Account
                      </label>
                      <select
                        value={effectiveEmail}
                        onChange={(e) => setSelectedEmail(e.target.value)}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                      >
                        {activeAccounts.map((acc) => (
                          <option key={acc.email} value={acc.email}>
                            {acc.email}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="submit"
                      disabled={isCreating}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                    >
                      <FilePlus2 className="h-4 w-4" />
                      {isCreating ? 'Creating Form...' : 'Create Google Form'}
                    </button>
                  </form>
                )}
              </div>
            </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {customTemplates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="flex flex-col justify-between overflow-hidden rounded-xl border border-stone-200 bg-stone-50/70 dark:border-zinc-800 dark:bg-zinc-950/60"
                  >
                    <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 to-emerald-500" />
                    <div className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-stone-900 dark:text-white">
                          {tpl.title}
                        </span>
                        <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                          {tpl.category}
                        </span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-stone-500 dark:text-zinc-400">
                        {tpl.description}
                      </p>

                      {/* Mini Preview Pills */}
                      <div className="flex flex-wrap gap-1">
                        <span className="rounded bg-white px-2 py-0.5 text-[10px] text-stone-600 dark:bg-zinc-900 dark:text-zinc-400">
                          7 Sections
                        </span>
                        <span className="rounded bg-white px-2 py-0.5 text-[10px] text-stone-600 dark:bg-zinc-900 dark:text-zinc-400">
                          1-Click Copy
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <a
                          href={tpl.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 font-semibold text-white hover:bg-emerald-500"
                        >
                          Use Template <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        {tpl.id !== 'tpl-author-featured' && (
                          <button
                            type="button"
                            onClick={() => onDeleteCustomTemplate(tpl.id)}
                            className="rounded-lg p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-zinc-800"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSaveCustomLink}
                className="space-y-2.5 rounded-xl border border-dashed border-stone-300 p-4 dark:border-zinc-700"
              >
                <div className="font-semibold text-stone-800 dark:text-zinc-200">
                  Add Your Own Google Form Template Link (<code>/copy</code> or{' '}
                  <code>/template/preview</code> URL)
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Template Title (e.g. Lab Viva Form)"
                    className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                    required
                  />
                  <input
                    type="url"
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    placeholder="https://docs.google.com/forms/d/.../copy"
                    className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                    required
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Short description (optional)"
                    className="min-w-[200px] flex-1 rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-xl bg-stone-900 px-3.5 py-2 font-semibold text-white hover:bg-stone-800 dark:bg-zinc-800 dark:hover:bg-zinc-700"
                  >
                    <Plus className="h-3.5 w-3.5" /> Save Template
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
