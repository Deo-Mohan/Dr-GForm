import { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  KeyRound,
  ShieldCheck,
  X,
} from 'lucide-react';

interface SetupModalProps {
  isOpen: boolean;
  currentClientId: string;
  onSave: (clientId: string) => void;
  onClearAllData: () => void;
  onClose: () => void;
}

export function SetupModal({
  isOpen,
  currentClientId,
  onSave,
  onClearAllData,
  onClose,
}: SetupModalProps) {
  const [clientId, setClientId] = useState(currentClientId);
  const [copiedOrigin, setCopiedOrigin] = useState(false);

  if (!isOpen) return null;

  const currentOrigin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'http://localhost:5173';

  const handleCopyOrigin = async () => {
    await navigator.clipboard.writeText(currentOrigin);
    setCopiedOrigin(true);
    setTimeout(() => setCopiedOrigin(false), 1800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(clientId.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-sm dark:bg-black/75">
      <div className="animate-modal-pop max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-stone-900 dark:text-white">
                Google OAuth Client Setup
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400">
                Browser-only mode — stored locally in your browser
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
            aria-label="Close setup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <label
              htmlFor="google-client-id"
              className="mb-1.5 block text-sm font-medium text-stone-800 dark:text-zinc-200"
            >
              Google OAuth 2.0 Web Client ID
            </label>
            <input
              id="google-client-id"
              type="text"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              placeholder="1234567890-xxxxxxxx.apps.googleusercontent.com"
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:placeholder-zinc-500"
              required
            />
          </div>

          <div className="space-y-2.5 rounded-xl border border-stone-200 bg-stone-50 p-4 text-xs text-stone-700 dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-300">
            <div className="flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>3-Minute Free Setup (No Google Verification Needed)</span>
            </div>
            <ol className="list-decimal space-y-1.5 pl-4 text-slate-600 dark:text-zinc-400">
              <li>
                Open{' '}
                <a
                  href="https://console.cloud.google.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                >
                  Google Cloud Console <ExternalLink className="h-3 w-3" />
                </a>
                , create a <strong>New Project</strong>, and select it.
              </li>
              <li>
                In <em>APIs &amp; Services → Library</em>, enable{' '}
                <strong>Google Drive API</strong>,{' '}
                <strong>Google Forms API</strong>, and{' '}
                <strong>Google Sheets API</strong>.
              </li>
              <li>
                In <em>OAuth consent screen / Audience</em>, pick{' '}
                <strong>External</strong> in <strong>Testing</strong> mode, and
                add every Gmail you want to link under{' '}
                <strong>Test users</strong> (up to 100 emails — prevents{' '}
                <em>&ldquo;Access blocked&rdquo;</em>).
              </li>
              <li>
                Go to <strong>Credentials → Create OAuth client ID → Web application</strong>{' '}
                (leave <em>Redirect URIs</em> blank) and add this exact{' '}
                <em>Authorized JavaScript origin</em>:
              </li>
            </ol>
            <div className="flex items-center justify-between rounded-lg border border-stone-200 bg-white px-3 py-2 font-mono text-[11px] text-emerald-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-emerald-300">
              <span className="truncate">{currentOrigin}</span>
              <button
                type="button"
                onClick={handleCopyOrigin}
                className="ml-2 inline-flex shrink-0 items-center gap-1 rounded-md bg-stone-100 px-2 py-1 text-stone-700 hover:bg-stone-200 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
              >
                {copiedOrigin ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />{' '}
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" /> Copy
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                onClearAllData();
                onClose();
              }}
              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
              title="Wipe all cached forms, tags, and linked sessions on this browser"
            >
              Clear Local Data
            </button>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500"
              >
                Save Client ID
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
