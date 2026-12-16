import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Lock,
  LockOpen,
  Pencil,
  Plus,
  QrCode,
  RefreshCw,
  Sparkles,
  Table2,
  Users,
} from 'lucide-react';
import { AnimatedNumber } from './AnimatedNumber';
import type { FormRecord, TagDefinition } from '../types/gform';

interface FormCardProps {
  form: FormRecord;
  maxResponses: number;
  allTags: TagDefinition[];
  assignedTagIds: string[];
  isSelected: boolean;
  isAccountActive: boolean;
  isTogglingStatus: boolean;
  isExportingCsv: boolean;
  isRefreshingForm: boolean;
  onToggleSelect: (formId: string) => void;
  onToggleFormTag: (formId: string, tagId: string) => void;
  onToggleAccepting: (form: FormRecord) => void;
  onExportCsv: (form: FormRecord) => void;
  onRefreshForm: (form: FormRecord) => void;
  onAnalyzeAi: (form: FormRecord) => void;
  onOpenQr: (form: FormRecord) => void;
  onViewResponses: (form: FormRecord) => void;
}

const TAG_COLOR_CLASSES: Record<string, string> = {
  rose: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  emerald:
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  amber:
    'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  sky: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
  violet:
    'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30',
  teal: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/30',
  indigo:
    'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/30',
};

export function FormCard({
  form,
  maxResponses,
  allTags,
  assignedTagIds,
  isSelected,
  isAccountActive,
  isTogglingStatus,
  isExportingCsv,
  isRefreshingForm,
  onToggleSelect,
  onToggleFormTag,
  onToggleAccepting,
  onExportCsv,
  onRefreshForm,
  onAnalyzeAi,
  onOpenQr,
  onViewResponses,
}: FormCardProps) {
  const [copied, setCopied] = useState(false);
  const [showTagMenu, setShowTagMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!showTagMenu) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowTagMenu(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowTagMenu(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [showTagMenu]);

  const handleCopyResponderLink = async () => {
    await navigator.clipboard.writeText(form.responderUri);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const statusBadge = () => {
    switch (form.acceptingStatus) {
      case 'accepting':
        return (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Accepting
          </span>
        );
      case 'closed':
        return (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            Closed
          </span>
        );
      default:
        return (
          <span
            title="Legacy Google Form created before Forms API publishSettings support"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-stone-200 bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
          >
            Legacy
          </span>
        );
    }
  };

  const formattedDate = new Date(form.modifiedTime).toLocaleDateString(
    undefined,
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }
  );

  const assignedTags = allTags.filter((t) => assignedTagIds.includes(t.id));
  const barPercent =
    maxResponses > 0
      ? Math.max(6, Math.round((form.responseCount / maxResponses) * 100))
      : 0;

  return (
    <div
      className={`card-chai animate-fade-up group flex flex-col justify-between rounded-2xl p-5 hover:-translate-y-0.5 ${
        isSelected ? '!border-emerald-500 ring-2 ring-emerald-500/20' : ''
      }`}
    >
      <div className="space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2.5">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => onToggleSelect(form.id)}
              aria-label={`Select ${form.title}`}
              className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded border-stone-300 accent-emerald-600"
            />
            <div className="min-w-0">
              <h3
                className="truncate text-[15px] font-semibold text-stone-900 dark:text-white"
                title={form.title}
              >
                {form.title}
              </h3>
              <p className="mt-0.5 truncate text-xs text-stone-500 dark:text-zinc-400">
                {form.accountEmail}
              </p>
            </div>
          </div>
          {statusBadge()}
        </div>

        {/* Response Metric + Visual Bar */}
        <div className="space-y-1.5 rounded-xl border border-stone-100 bg-stone-50/80 p-3 dark:border-zinc-800/80 dark:bg-zinc-950/60">
          <div className="flex items-center justify-between text-xs">
            <div className="inline-flex items-center gap-1.5 font-mono font-semibold text-stone-900 dark:text-zinc-100">
              <Users className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <AnimatedNumber value={form.responseCount} />
              <span className="font-sans font-normal text-stone-500 dark:text-zinc-400">
                responses
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-stone-500 dark:text-zinc-500">
              {typeof form.questionCount === 'number' && (
                <span>{form.questionCount} items</span>
              )}
              <span>• {formattedDate}</span>
            </div>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
              style={{ width: `${form.responseCount > 0 ? barPercent : 0}%` }}
            />
          </div>
        </div>

        {/* Tags row */}
        <div ref={menuRef} className="relative flex flex-wrap items-center gap-1.5">
          {assignedTags.map((tag) => (
            <button
              key={tag.id}
              type="button"
              onClick={() => onToggleFormTag(form.id, tag.id)}
              title="Click to remove tag"
              className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition hover:opacity-80 ${
                TAG_COLOR_CLASSES[tag.color] ?? TAG_COLOR_CLASSES.emerald
              }`}
            >
              {tag.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setShowTagMenu((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-md border border-dashed border-stone-300 px-2 py-0.5 text-[11px] text-stone-500 transition hover:border-emerald-500 hover:text-emerald-700 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-emerald-500 dark:hover:text-emerald-300"
          >
            <Plus className="h-3 w-3" /> Tag
          </button>

          {showTagMenu && (
            <div className="animate-modal-pop absolute left-0 top-7 z-20 w-48 rounded-xl border border-stone-200 bg-white p-1.5 shadow-xl dark:border-zinc-700 dark:bg-zinc-950">
              {allTags.map((tag) => {
                const active = assignedTagIds.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => {
                      onToggleFormTag(form.id, tag.id);
                      setShowTagMenu(false);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs text-stone-800 hover:bg-stone-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <span>{tag.label}</span>
                    {active && (
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-4 space-y-2.5 border-t border-stone-100 pt-3.5 dark:border-zinc-800/80">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onToggleAccepting(form)}
            disabled={
              !form.supportsPublishSettings || !isAccountActive || isTogglingStatus
            }
            title={
              !form.supportsPublishSettings
                ? 'Legacy form: open Form Editor Settings to toggle responses'
                : !isAccountActive
                ? 'Reconnect account to toggle form status'
                : form.acceptingStatus === 'accepting'
                ? 'Stop accepting responses'
                : 'Start accepting responses'
            }
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-45 ${
              form.acceptingStatus === 'accepting'
                ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20'
            }`}
          >
            {form.acceptingStatus === 'accepting' ? (
              <>
                <Lock className="h-3.5 w-3.5" />
                {isTogglingStatus ? 'Updating...' : 'Close Form'}
              </>
            ) : (
              <>
                <LockOpen className="h-3.5 w-3.5" />
                {isTogglingStatus ? 'Updating...' : 'Reopen Form'}
              </>
            )}
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onAnalyzeAi(form)}
              disabled={!isAccountActive}
              title={
                !isAccountActive
                  ? 'Reconnect account to run AI Insights'
                  : 'Summarize responses with AI (PII stripped)'
              }
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI
            </button>
            <button
              type="button"
              onClick={() => onRefreshForm(form)}
              disabled={!isAccountActive || isRefreshingForm}
              title={
                !isAccountActive
                  ? 'Reconnect account to refresh this form'
                  : 'Refresh live response count'
              }
              className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 ${
                  isRefreshingForm ? 'animate-spin' : ''
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => onExportCsv(form)}
              disabled={!isAccountActive || isExportingCsv}
              title={
                !isAccountActive
                  ? 'Reconnect account to export responses'
                  : 'Download responses as Excel-ready CSV'
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              <Download className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              {isExportingCsv ? 'Exporting...' : 'CSV'}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyResponderLink}
              className="inline-flex items-center gap-1 rounded-lg bg-stone-100 px-2.5 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-200 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />{' '}
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Link
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onOpenQr(form)}
              title="Generate QR Code"
              className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              <QrCode className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onViewResponses(form)}
              disabled={!isAccountActive}
              title={
                !isAccountActive
                  ? 'Reconnect account to preview responses'
                  : 'Preview responses in-app'
              }
              className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-45 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              <Table2 className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {form.linkedSheetUrl && (
              <a
                href={form.linkedSheetUrl}
                target="_blank"
                rel="noreferrer"
                title="Open Linked Google Sheet"
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" /> Sheet
              </a>
            )}
            <a
              href={form.editorUrl}
              target="_blank"
              rel="noreferrer"
              title="Open Form Editor"
              className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              <Pencil className="h-3.5 w-3.5" /> Edit
            </a>
            <a
              href={form.responderUri}
              target="_blank"
              rel="noreferrer"
              title="Open Live Form"
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-500"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Open
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
