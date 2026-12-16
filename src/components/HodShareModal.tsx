import { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  RefreshCw,
  Share2,
  X,
} from 'lucide-react';
import type { LinkedAccount } from '../types/gform';

interface HodShareModalProps {
  isOpen: boolean;
  accounts: LinkedAccount[];
  existingSheetId?: string;
  visibleFormCount: number;
  isSyncing: boolean;
  onSyncSheet: (ownerEmail: string, sheetId?: string) => Promise<void>;
  onClearSheetId: () => void;
  onClose: () => void;
}

export function HodShareModal({
  isOpen,
  accounts,
  existingSheetId,
  visibleFormCount,
  isSyncing,
  onSyncSheet,
  onClearSheetId,
  onClose,
}: HodShareModalProps) {
  const activeAccounts = accounts.filter(
    (a) => a.status === 'active' && Boolean(a.accessToken)
  );
  const [selectedEmail, setSelectedEmail] = useState(
    activeAccounts[0]?.email ?? ''
  );
  const [customSheetId, setCustomSheetId] = useState(existingSheetId ?? '');

  if (!isOpen) return null;

  const effectiveEmail =
    activeAccounts.find((a) => a.email === selectedEmail)?.email ??
    activeAccounts[0]?.email ??
    '';

  const sheetUrl = existingSheetId
    ? `https://docs.google.com/spreadsheets/d/${existingSheetId}/edit`
    : null;

  const handleSync = async () => {
    if (!effectiveEmail) return;
    await onSyncSheet(effectiveEmail, customSheetId.trim() || existingSheetId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-sm dark:bg-black/75">
      <div className="animate-modal-pop max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
              <Share2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-stone-900 dark:text-white">
                HOD / Principal View-Only Sheet
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400">
                Sync {visibleFormCount} visible forms to one shareable Google Sheet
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

        <div className="space-y-4 p-6 text-xs text-stone-700 dark:text-zinc-300">
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 leading-relaxed text-stone-600 dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-400">
            Create or update a single Google Sheet with live form statuses,
            response counts, and tags—then share that Sheet as{' '}
            <strong className="text-stone-900 dark:text-zinc-200">Viewer</strong>{' '}
            with your HOD or Principal without sharing Gmail credentials.
          </div>

          {activeAccounts.length === 0 ? (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              Connect or reconnect at least one Google account first to create
              or update the HOD Summary Sheet.
            </div>
          ) : (
            <>
              <div>
                <label className="mb-1.5 block font-medium text-stone-800 dark:text-zinc-200">
                  Google Account That Owns the Summary Sheet
                </label>
                <select
                  value={effectiveEmail}
                  onChange={(e) => setSelectedEmail(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 text-xs text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                >
                  {activeAccounts.map((acc) => (
                    <option key={acc.email} value={acc.email}>
                      {acc.email}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-medium text-stone-800 dark:text-zinc-200">
                  Existing Spreadsheet ID (optional — leave blank to create new)
                </label>
                <input
                  type="text"
                  value={customSheetId}
                  onChange={(e) => setCustomSheetId(e.target.value)}
                  placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 font-mono text-[11px] text-stone-900 placeholder-stone-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:placeholder-zinc-500"
                />
              </div>

              {sheetUrl && (
                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                  <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="font-medium">Summary Sheet linked</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCustomSheetId('');
                        onClearSheetId();
                      }}
                      className="text-[11px] text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-white"
                    >
                      Unlink
                    </button>
                    <a
                      href={sheetUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500"
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5" />
                      Open Sheet
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              )}
            </>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-300 px-4 py-2 font-medium text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleSync}
              disabled={isSyncing || !effectiveEmail}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`}
              />
              {isSyncing
                ? 'Syncing...'
                : existingSheetId || customSheetId.trim()
                ? 'Update Summary Sheet'
                : 'Create & Sync Sheet'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
