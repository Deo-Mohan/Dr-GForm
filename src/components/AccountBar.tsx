import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type { LinkedAccount } from '../types/gform';

interface AccountBarProps {
  accounts: LinkedAccount[];
  selectedAccount: string;
  onSelectAccount: (email: string) => void;
  onConnectNew: () => void;
  onReconnect: (email: string) => void;
  onRemoveAccount: (email: string) => void;
  isConnecting: boolean;
}

export function AccountBar({
  accounts,
  selectedAccount,
  onSelectAccount,
  onConnectNew,
  onReconnect,
  onRemoveAccount,
  isConnecting,
}: AccountBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onClick={() => onSelectAccount('all')}
        className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
          selectedAccount === 'all'
            ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-600/20 dark:border-emerald-500 dark:bg-emerald-500/20 dark:text-emerald-200'
            : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700'
        }`}
      >
        <span>All Accounts</span>
        <span
          className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
            selectedAccount === 'all'
              ? 'bg-white/20 text-white dark:bg-emerald-500/30 dark:text-emerald-200'
              : 'bg-stone-100 text-stone-600 dark:bg-zinc-800 dark:text-zinc-300'
          }`}
        >
          {accounts.length}
        </span>
      </button>

      {accounts.map((acc) => {
        const isSelected = selectedAccount === acc.email;
        const isExpired = acc.status !== 'active';

        return (
          <div
            key={acc.email}
            className={`group inline-flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs transition-all duration-200 ${
              isSelected
                ? 'border-emerald-600 bg-emerald-50 text-emerald-950 shadow-sm dark:border-emerald-500 dark:bg-emerald-500/15 dark:text-white'
                : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700'
            }`}
          >
            <button
              type="button"
              onClick={() => onSelectAccount(acc.email)}
              className="flex items-center gap-2 text-left"
            >
              {acc.picture ? (
                <img
                  src={acc.picture}
                  alt={acc.name}
                  className="h-5 w-5 rounded-full object-cover ring-1 ring-stone-200 dark:ring-zinc-700"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">
                  {acc.email[0]?.toUpperCase()}
                </span>
              )}
              <span className="max-w-[170px] truncate font-medium">
                {acc.email}
              </span>
              {isExpired ? (
                <span
                  title="1-hour browser token expired. Click Reconnect to refresh."
                  className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
                >
                  <AlertTriangle className="h-3 w-3" /> Expired
                </span>
              ) : (
                <span
                  title="Session active"
                  className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"
                >
                  <CheckCircle2 className="h-3 w-3" /> Active
                </span>
              )}
            </button>

            {isExpired && (
              <button
                type="button"
                onClick={() => onReconnect(acc.email)}
                disabled={isConnecting}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 px-2 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-500/30 disabled:opacity-50 dark:text-amber-200"
                title="Reconnect Google session"
              >
                <RefreshCw className="h-3 w-3" /> Reconnect
              </button>
            )}

            <button
              type="button"
              onClick={() => onRemoveAccount(acc.email)}
              className="rounded-md p-1 text-stone-400 opacity-75 transition hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-rose-400"
              title={`Unlink ${acc.email}`}
              aria-label={`Unlink ${acc.email}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}

      <button
        type="button"
        onClick={onConnectNew}
        disabled={isConnecting}
        className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-emerald-500/60 bg-emerald-50/70 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-600 hover:bg-emerald-100/80 disabled:opacity-50 dark:border-emerald-500/50 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
      >
        <Plus className="h-3.5 w-3.5" />
        {isConnecting ? 'Connecting...' : 'Link Google Account'}
      </button>
    </div>
  );
}
