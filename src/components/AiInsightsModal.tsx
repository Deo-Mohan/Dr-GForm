import { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  X,
} from 'lucide-react';
import type { AiFormDigest } from '../types/ai';

interface AiInsightsModalProps {
  isOpen: boolean;
  formTitle: string;
  isLoading: boolean;
  error: string | null;
  digest: AiFormDigest | null;
  onClose: () => void;
}

export function AiInsightsModal({
  isOpen,
  formTitle,
  isLoading,
  error,
  digest,
  onClose,
}: AiInsightsModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopySummary = async () => {
    if (!digest) return;
    const text = [
      `AI Summary — ${formTitle}`,
      `Analyzed: ${digest.analyzedResponses} responses`,
      '',
      'Key Takeaways:',
      ...digest.summaryBullets.map((b) => `• ${b}`),
      '',
      ...(digest.positiveThemes.length > 0
        ? ['Positive Highlights:', ...digest.positiveThemes.map((p) => `+ ${p}`), '']
        : []),
      ...(digest.issuesToAddress.length > 0
        ? ['Issues to Address:', ...digest.issuesToAddress.map((i) => `! ${i}`), '']
        : []),
      ...(digest.recommendedActions.length > 0
        ? ['Recommended Actions:', ...digest.recommendedActions.map((a) => `→ ${a}`)]
        : []),
    ].join('\n');

    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-sm dark:bg-black/75">
      <div className="animate-modal-pop max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-stone-900 dark:text-white">
                AI Insights — {formTitle}
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400">
                {digest ? digest.providerLabel : 'Analyzing sanitized responses...'}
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

        <div className="space-y-4 p-6 text-xs">
          {isLoading && (
            <div className="space-y-3 py-8 text-center">
              <Sparkles className="mx-auto h-7 w-7 animate-pulse text-emerald-600 dark:text-emerald-400" />
              <p className="font-medium text-stone-700 dark:text-zinc-200">
                Stripping PII &amp; generating structured insights...
              </p>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {error}
            </div>
          )}

          {digest && !isLoading && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    <strong>Privacy Shield:</strong>{' '}
                    {digest.redactedColumns.length} sensitive columns skipped •{' '}
                    {digest.inlineRedactionsCount} inline emails/phones masked
                  </span>
                </div>
                <span className="font-semibold">
                  {digest.analyzedResponses} responses
                </span>
              </div>

              <div className="space-y-2 rounded-xl border border-stone-200 bg-stone-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                <h3 className="font-semibold text-stone-900 dark:text-white">
                  Executive Summary
                </h3>
                <ul className="list-disc space-y-1.5 pl-4 text-stone-700 dark:text-zinc-300">
                  {digest.summaryBullets.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/5">
                  <h4 className="flex items-center gap-1.5 font-semibold text-emerald-800 dark:text-emerald-300">
                    <ThumbsUp className="h-3.5 w-3.5" /> Positive Highlights
                  </h4>
                  {digest.positiveThemes.length > 0 ? (
                    <ul className="space-y-1.5 text-stone-700 dark:text-zinc-300">
                      {digest.positiveThemes.map((p, idx) => (
                        <li key={idx}>• {p}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-stone-500 dark:text-zinc-500">
                      No positive themes detected.
                    </p>
                  )}
                </div>

                <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-500/20 dark:bg-amber-500/5">
                  <h4 className="flex items-center gap-1.5 font-semibold text-amber-800 dark:text-amber-300">
                    <AlertCircle className="h-3.5 w-3.5" /> Issues to Address
                  </h4>
                  {digest.issuesToAddress.length > 0 ? (
                    <ul className="space-y-1.5 text-stone-700 dark:text-zinc-300">
                      {digest.issuesToAddress.map((i, idx) => (
                        <li key={idx}>• {i}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-stone-500 dark:text-zinc-500">
                      No major issues flagged.
                    </p>
                  )}
                </div>
              </div>

              {digest.recommendedActions.length > 0 && (
                <div className="space-y-2 rounded-xl border border-stone-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                  <h4 className="flex items-center gap-1.5 font-semibold text-stone-900 dark:text-white">
                    <Lightbulb className="h-3.5 w-3.5 text-amber-500" />{' '}
                    Recommended Actions
                  </h4>
                  <ul className="space-y-1 text-stone-700 dark:text-zinc-300">
                    {digest.recommendedActions.map((a, idx) => (
                      <li key={idx}>→ {a}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 px-3.5 py-2 font-semibold text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy for HOD / Email
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-500"
                >
                  Done
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
