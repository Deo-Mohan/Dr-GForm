import { useState } from 'react';
import { Download, Search, Table2, X } from 'lucide-react';
import { TableSkeletonRows } from './Skeletons';
import type { FullFormResponseRow } from '../lib/googleApi';
import type { FormRecord } from '../types/gform';

interface ResponseDrawerProps {
  form: FormRecord | null;
  headers: string[];
  rows: FullFormResponseRow[];
  isLoading: boolean;
  error: string | null;
  onExportCsv: (form: FormRecord) => void;
  onClose: () => void;
}

export function ResponseDrawer({
  form,
  headers,
  rows,
  isLoading,
  error,
  onExportCsv,
  onClose,
}: ResponseDrawerProps) {
  const [query, setQuery] = useState('');

  if (!form) return null;

  const q = query.trim().toLowerCase();
  const filteredRows = q
    ? rows.filter((r) => {
        if (r.respondentEmail.toLowerCase().includes(q)) return true;
        return Object.values(r.answers).some((val) =>
          val.toLowerCase().includes(q)
        );
      })
    : rows;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-stone-950/50 backdrop-blur-xs dark:bg-black/75">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="animate-fade-up relative z-10 flex h-full w-full max-w-3xl flex-col border-l border-stone-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4 dark:border-zinc-800">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-400">
              <Table2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold text-stone-900 dark:text-white">
                {form.title}
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400">
                {rows.length} total responses &bull; {form.accountEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onExportCsv(form)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              <Download className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              CSV
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="border-b border-stone-100 px-5 py-3 dark:border-zinc-800">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search responses by email or answer text..."
              className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pl-9 pr-3 text-xs text-stone-900 placeholder-stone-400 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
            />
          </div>
        </div>

        <div className="flex-1 overflow-auto p-5">
          {isLoading ? (
            <TableSkeletonRows rows={7} />
          ) : error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {error}
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="py-12 text-center text-xs text-stone-500 dark:text-zinc-400">
              No responses match your search.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-stone-200 dark:border-zinc-800">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50 text-[11px] font-semibold text-stone-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                    <th className="whitespace-nowrap px-3 py-2.5">Submitted</th>
                    <th className="whitespace-nowrap px-3 py-2.5">Email</th>
                    {headers.map((h) => (
                      <th key={h} className="min-w-[140px] px-3 py-2.5">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-zinc-800/80">
                  {filteredRows.slice(0, 150).map((row) => (
                    <tr
                      key={row.responseId}
                      className="hover:bg-stone-50/80 dark:hover:bg-zinc-800/40"
                    >
                      <td className="whitespace-nowrap px-3 py-2 text-[11px] text-stone-500 dark:text-zinc-400">
                        {row.submittedAt
                          ? new Date(row.submittedAt).toLocaleString()
                          : '—'}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 font-medium text-stone-800 dark:text-zinc-200">
                        {row.respondentEmail || 'Anonymous'}
                      </td>
                      {headers.map((h) => (
                        <td
                          key={h}
                          className="max-w-[240px] truncate px-3 py-2 text-stone-700 dark:text-zinc-300"
                          title={row.answers[h] || ''}
                        >
                          {row.answers[h] || '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
