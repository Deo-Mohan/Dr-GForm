import { useState } from 'react';
import { Check, Clock, Code2, Copy, ExternalLink, Mail, X } from 'lucide-react';
import type { FormRecord } from '../types/gform';

interface AppsScriptModalProps {
  isOpen: boolean;
  forms: FormRecord[];
  onClose: () => void;
}

type ScriptMode = 'auto_close' | 'daily_digest';

export function AppsScriptModal({
  isOpen,
  forms,
  onClose,
}: AppsScriptModalProps) {
  const [mode, setMode] = useState<ScriptMode>('auto_close');
  const [selectedFormId, setSelectedFormId] = useState(forms[0]?.id ?? '');
  const [closeDateTime, setCloseDateTime] = useState('2026-12-20T17:00');
  const [digestEmail, setDigestEmail] = useState('');
  const [digestHour, setDigestHour] = useState('18');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const targetForm =
    forms.find((f) => f.id === selectedFormId) ?? forms[0] ?? null;

  const generateAutoCloseScript = () => {
    const formId = targetForm?.id || 'YOUR_FORM_ID_HERE';
    const formTitle = (targetForm?.title || 'Target Form').replace(/'/g, "\\'");
    const isoTarget = closeDateTime || '2026-12-20T17:00';

    return `/**
 * Dr. GForm — Scheduled Auto-Close Companion Script
 * Paste into https://script.google.com under the account that owns the form,
 * then run setupAutoCloseTrigger() ONCE.
 */
function closeFormNow() {
  var form = FormApp.openById('${formId}');
  form.setAcceptingResponses(false);
  Logger.log('Closed form: ${formTitle}');
}

function setupAutoCloseTrigger() {
  var closeAt = new Date('${isoTarget}:00');
  ScriptApp.newTrigger('closeFormNow')
    .timeBased()
    .at(closeAt)
    .create();
  Logger.log('Scheduled auto-close for ' + closeAt.toString());
}`;
  };

  const generateDailyDigestScript = () => {
    const email = digestEmail.trim() || 'coordinator@example.com';
    const hour = Number(digestHour) || 18;
    const formIds = forms
      .slice(0, 15)
      .map(
        (f) => `  { id: '${f.id}', title: '${f.title.replace(/'/g, "\\'")}' }`
      )
      .join(',\n');

    return `/**
 * Dr. GForm — Daily Email Digest Companion Script
 * Paste into https://script.google.com and run setupDailyDigestTrigger() ONCE.
 * Note: Include forms owned by (or shared with) the Apps Script account.
 */
var MONITORED_FORMS = [
${formIds || "  { id: 'YOUR_FORM_ID', title: 'Sample Form' }"}
];

function sendDailyFormDigest() {
  var lines = ['Dr. GForm Daily Summary:\\n'];
  MONITORED_FORMS.forEach(function(entry) {
    try {
      var form = FormApp.openById(entry.id);
      var count = form.getResponses().length;
      var status = form.isAcceptingResponses() ? 'Accepting' : 'Closed';
      lines.push('- ' + entry.title + ': ' + count + ' responses (' + status + ')');
    } catch (err) {
      lines.push('- ' + entry.title + ': Unable to access (' + err.message + ')');
    }
  });

  MailApp.sendEmail({
    to: '${email}',
    subject: 'Dr. GForm Daily Digest (' + new Date().toLocaleDateString() + ')',
    body: lines.join('\\n')
  });
}

function setupDailyDigestTrigger() {
  ScriptApp.newTrigger('sendDailyFormDigest')
    .timeBased()
    .everyDays(1)
    .atHour(${hour})
    .create();
}`;
  };

  const scriptCode =
    mode === 'auto_close'
      ? generateAutoCloseScript()
      : generateDailyDigestScript();

  const handleCopy = async () => {
    await navigator.clipboard.writeText(scriptCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-sm dark:bg-black/75">
      <div className="animate-modal-pop max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
              <Code2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-stone-900 dark:text-white">
                Apps Script Automation Generator
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400">
                Run scheduled closes &amp; daily email digests on Google&apos;s servers for free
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
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode('auto_close')}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 font-semibold transition ${
                mode === 'auto_close'
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-200'
                  : 'border-stone-200 bg-stone-50 text-stone-600 hover:text-stone-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              <Clock className="h-4 w-4" /> Scheduled Auto-Close
            </button>
            <button
              type="button"
              onClick={() => setMode('daily_digest')}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 font-semibold transition ${
                mode === 'daily_digest'
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-200'
                  : 'border-stone-200 bg-stone-50 text-stone-600 hover:text-stone-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              <Mail className="h-4 w-4" /> Daily Email Digest
            </button>
          </div>

          {mode === 'auto_close' ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-medium text-stone-700 dark:text-zinc-300">
                  Target Form
                </label>
                <select
                  value={targetForm?.id ?? ''}
                  onChange={(e) => setSelectedFormId(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                >
                  {forms.length === 0 ? (
                    <option value="">No synced forms yet</option>
                  ) : (
                    forms.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.title} ({f.accountEmail})
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-stone-700 dark:text-zinc-300">
                  Auto-Close Date &amp; Time
                </label>
                <input
                  type="datetime-local"
                  value={closeDateTime}
                  onChange={(e) => setCloseDateTime(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-medium text-stone-700 dark:text-zinc-300">
                  Recipient Email
                </label>
                <input
                  type="email"
                  value={digestEmail}
                  onChange={(e) => setDigestEmail(e.target.value)}
                  placeholder="hod@college.edu"
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-stone-900 placeholder-stone-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:placeholder-zinc-500"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-stone-700 dark:text-zinc-300">
                  Daily Send Hour (0–23)
                </label>
                <input
                  type="number"
                  min={0}
                  max={23}
                  value={digestHour}
                  onChange={(e) => setDigestHour(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
              </div>
            </div>
          )}

          <div className="relative">
            <pre className="max-h-60 overflow-auto rounded-xl border border-stone-200 bg-stone-900 p-4 font-mono text-[11px] leading-relaxed text-emerald-300 dark:border-zinc-800 dark:bg-zinc-950">
              {scriptCode}
            </pre>
            <button
              type="button"
              onClick={handleCopy}
              className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-lg bg-stone-800 px-2.5 py-1.5 text-[11px] font-semibold text-stone-100 hover:bg-stone-700"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Copy Code.gs
                </>
              )}
            </button>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-[11px] leading-relaxed text-stone-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-zinc-300">
            <div className="mb-1.5 font-bold text-amber-900 dark:text-amber-300">
              Where &amp; How to Use This Script (4 Quick Steps):
            </div>
            <ol className="list-decimal space-y-1 pl-4">
              <li>
                <strong>Where:</strong> Open{' '}
                <a
                  href="https://script.google.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-emerald-700 underline dark:text-emerald-400"
                >
                  script.google.com
                </a>{' '}
                using the{' '}
                <strong>
                  {mode === 'auto_close' && targetForm
                    ? targetForm.accountEmail
                    : 'Gmail account that owns the form(s)'}
                </strong>
                .
              </li>
              <li>
                <strong>Paste:</strong> Click <strong>New Project</strong> →
                replace everything in <code className="font-mono">Code.gs</code>{' '}
                with the copied code → press <strong>Ctrl + S</strong> to save.
              </li>
              <li>
                <strong>Activate (Run Once):</strong> In the top toolbar
                dropdown, select{' '}
                <code className="font-mono font-semibold">
                  {mode === 'auto_close'
                    ? 'setupAutoCloseTrigger'
                    : 'setupDailyDigestTrigger'}
                </code>{' '}
                and click <strong>Run</strong>, then allow Google permissions.
              </li>
              <li>
                <strong>Verify:</strong> Click the <strong>Triggers</strong>{' '}
                (clock icon) on the left menu of Apps Script to confirm it is
                scheduled. Google&apos;s servers will run it automatically even
                when your PC is off.
              </li>
            </ol>
          </div>

          <div className="flex items-center justify-between text-stone-500 dark:text-zinc-400">
            <a
              href="https://script.google.com/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
            >
              Open script.google.com <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-300 px-4 py-2 font-medium text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
