import {
  Download,
  ExternalLink,
  FileSpreadsheet,
  Lock,
  LockOpen,
  Pencil,
  QrCode,
  RefreshCw,
  Sparkles,
  Table2,
} from 'lucide-react';
import type { FormRecord, LinkedAccount, TagDefinition } from '../types/gform';

interface FormTableProps {
  forms: FormRecord[];
  accounts: LinkedAccount[];
  allTags: TagDefinition[];
  formTags: Record<string, string[]>;
  selectedFormIds: Set<string>;
  togglingFormId: string | null;
  exportingFormId: string | null;
  refreshingFormId: string | null;
  onToggleSelect: (formId: string) => void;
  onToggleSelectAll: () => void;
  onToggleAccepting: (form: FormRecord) => void;
  onExportCsv: (form: FormRecord) => void;
  onRefreshForm: (form: FormRecord) => void;
  onAnalyzeAi: (form: FormRecord) => void;
  onOpenQr: (form: FormRecord) => void;
  onViewResponses: (form: FormRecord) => void;
}

export function FormTable({
  forms,
  accounts,
  allTags,
  formTags,
  selectedFormIds,
  togglingFormId,
  exportingFormId,
  refreshingFormId,
  onToggleSelect,
  onToggleSelectAll,
  onToggleAccepting,
  onExportCsv,
  onRefreshForm,
  onAnalyzeAi,
  onOpenQr,
  onViewResponses,
}: FormTableProps) {
  const tagMap = new Map(allTags.map((t) => [t.id, t.label]));
  const allSelected =
    forms.length > 0 && forms.every((f) => selectedFormIds.has(f.id));

  return (
    <div className="animate-fade-up overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50/80 text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={onToggleSelectAll}
                  aria-label="Select all visible forms"
                  className="h-4 w-4 cursor-pointer rounded border-stone-300 accent-emerald-600"
                />
              </th>
              <th className="px-4 py-3">Form &amp; Owner</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Responses</th>
              <th className="px-4 py-3">Tags</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 dark:divide-zinc-800/80">
            {forms.map((form) => {
              const acc = accounts.find((a) => a.email === form.accountEmail);
              const isAccountActive = Boolean(
                acc && acc.status === 'active' && acc.accessToken
              );
              const labels = (formTags[form.id] ?? [])
                .map((id) => tagMap.get(id))
                .filter(Boolean);

              return (
                <tr
                  key={form.id}
                  className={`transition hover:bg-stone-50/70 dark:hover:bg-zinc-800/40 ${
                    selectedFormIds.has(form.id)
                      ? 'bg-emerald-50/60 dark:bg-emerald-500/10'
                      : ''
                  }`}
                >
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedFormIds.has(form.id)}
                      onChange={() => onToggleSelect(form.id)}
                      aria-label={`Select ${form.title}`}
                      className="h-4 w-4 cursor-pointer rounded border-stone-300 accent-emerald-600"
                    />
                  </td>
                  <td className="max-w-[260px] px-4 py-3">
                    <div
                      className="truncate font-semibold text-stone-900 dark:text-white"
                      title={form.title}
                    >
                      {form.title}
                    </div>
                    <div className="truncate text-[11px] text-stone-500 dark:text-zinc-400">
                      {form.accountEmail}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {form.acceptingStatus === 'accepting' ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Accepting
                      </span>
                    ) : form.acceptingStatus === 'closed' ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                        Closed
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-600 dark:bg-zinc-800 dark:text-zinc-300">
                        Legacy
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-stone-900 dark:text-zinc-100">
                    {form.responseCount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {labels.length > 0 ? (
                        labels.map((label) => (
                          <span
                            key={label}
                            className="rounded border border-stone-200 bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                          >
                            {label}
                          </span>
                        ))
                      ) : (
                        <span className="text-stone-400 dark:text-zinc-600">
                          —
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-stone-500 dark:text-zinc-400">
                    {new Date(form.modifiedTime).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onViewResponses(form)}
                        disabled={!isAccountActive}
                        title="Preview responses"
                        className="rounded-lg border border-stone-200 p-1.5 text-teal-600 hover:bg-stone-100 disabled:opacity-40 dark:border-zinc-700 dark:text-teal-400 dark:hover:bg-zinc-800"
                      >
                        <Table2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenQr(form)}
                        title="Form QR Code"
                        className="rounded-lg border border-stone-200 p-1.5 text-stone-600 hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        <QrCode className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onAnalyzeAi(form)}
                        disabled={!isAccountActive}
                        title="AI Insights (PII stripped)"
                        className="rounded-lg border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100 disabled:opacity-40 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleAccepting(form)}
                        disabled={
                          !form.supportsPublishSettings ||
                          !isAccountActive ||
                          togglingFormId === form.id
                        }
                        title={
                          form.acceptingStatus === 'accepting'
                            ? 'Close Form'
                            : 'Reopen Form'
                        }
                        className="rounded-lg border border-stone-200 p-1.5 text-stone-600 hover:bg-stone-100 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        {form.acceptingStatus === 'accepting' ? (
                          <Lock className="h-3.5 w-3.5 text-rose-500" />
                        ) : (
                          <LockOpen className="h-3.5 w-3.5 text-emerald-500" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRefreshForm(form)}
                        disabled={
                          !isAccountActive || refreshingFormId === form.id
                        }
                        title="Refresh count"
                        className="rounded-lg border border-stone-200 p-1.5 text-stone-600 hover:bg-stone-100 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${
                            refreshingFormId === form.id ? 'animate-spin' : ''
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => onExportCsv(form)}
                        disabled={
                          !isAccountActive || exportingFormId === form.id
                        }
                        title="Download CSV"
                        className="rounded-lg border border-stone-200 p-1.5 text-stone-600 hover:bg-stone-100 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        <Download className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                      </button>
                      {form.linkedSheetUrl && (
                        <a
                          href={form.linkedSheetUrl}
                          target="_blank"
                          rel="noreferrer"
                          title="Open Linked Sheet"
                          className="rounded-lg border border-stone-200 p-1.5 text-emerald-600 hover:bg-emerald-50 dark:border-zinc-700 dark:text-emerald-400 dark:hover:bg-zinc-800"
                        >
                          <FileSpreadsheet className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <a
                        href={form.editorUrl}
                        target="_blank"
                        rel="noreferrer"
                        title="Edit Form"
                        className="rounded-lg border border-stone-200 p-1.5 text-stone-600 hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </a>
                      <a
                        href={form.responderUri}
                        target="_blank"
                        rel="noreferrer"
                        title="Open Live Form"
                        className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-500"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
