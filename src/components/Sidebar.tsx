import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  Download,
  FileText,
  KeyRound,
  LayoutTemplate,
  Lock,
  Moon,
  MoonStar,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Share2,
  ShieldCheck,
  Sparkles,
  Sun,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import PlugConnectedIcon from './icons/plug-connected-icon';
import type { AiConfig } from '../types/ai';
import type {
  AppPage,
  FormAcceptingStatus,
  LinkedAccount,
  TagDefinition,
} from '../types/gform';
import type { ThemeMode } from '../lib/theme';

interface SidebarProps {
  onSelectPage: (page: AppPage) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  accounts: LinkedAccount[];
  selectedAccount: string;
  onSelectAccount: (email: string) => void;
  onConnectNew: () => void;
  onReconnect: (email: string) => void;
  onRemoveAccount: (email: string) => void;
  isConnecting: boolean;
  statusFilter: 'all' | FormAcceptingStatus;
  onSelectStatus: (status: 'all' | FormAcceptingStatus) => void;
  statusCounts: Record<'all' | 'accepting' | 'closed' | 'legacy', number>;
  tags: TagDefinition[];
  tagFilter: string;
  onSelectTag: (tagId: string) => void;
  onOpenTagManager: () => void;
  hasClientId: boolean;
  aiConfig: AiConfig;
  onOpenSetup: () => void;
  onOpenAiSetup: () => void;
  onOpenTemplates: () => void;
  onOpenHodModal: () => void;
  onOpenAppsScript: () => void;
  onExportBackup: () => void;
  onTriggerImport: () => void;
  mobileOpen: boolean;
  onSetMobileOpen: (open: boolean) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const TAG_PILL_COLORS: Record<string, string> = {
  rose: 'border-rose-200 bg-rose-50/80 text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300',
  emerald:
    'border-emerald-200 bg-emerald-50/80 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
  amber:
    'border-amber-200 bg-amber-50/80 text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
  sky: 'border-sky-200 bg-sky-50/80 text-sky-700 hover:bg-sky-100 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300',
  violet:
    'border-violet-200 bg-violet-50/80 text-violet-700 hover:bg-violet-100 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300',
  teal: 'border-teal-200 bg-teal-50/80 text-teal-700 hover:bg-teal-100 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-300',
};

export function Sidebar({
  onSelectPage,
  theme,
  onToggleTheme,
  accounts,
  selectedAccount,
  onSelectAccount,
  onConnectNew,
  onReconnect,
  onRemoveAccount,
  isConnecting,
  statusFilter,
  onSelectStatus,
  statusCounts,
  tags,
  tagFilter,
  onSelectTag,
  onOpenTagManager,
  hasClientId,
  aiConfig,
  onOpenSetup,
  onOpenAiSetup,
  onOpenTemplates,
  onOpenHodModal,
  onOpenAppsScript,
  onExportBackup,
  onTriggerImport,
  mobileOpen,
  onSetMobileOpen,
  collapsed,
  onToggleCollapse,
}: SidebarProps) {
  const handleEmptySidebarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, select')) return;
    onToggleCollapse();
  };

  const navContent = (isCollapsed: boolean) => (
    <div
      onClick={handleEmptySidebarClick}
      title={
        isCollapsed
          ? 'Click empty space to expand sidebar'
          : 'Click empty space to collapse sidebar'
      }
      className={`flex h-full cursor-pointer flex-col justify-between overflow-x-hidden bg-white/85 py-4 backdrop-blur-md dark:bg-zinc-950/90 ${
        isCollapsed ? 'items-center px-2' : 'px-3.5'
      }`}
    >
      <div
        className={`w-full space-y-5 overflow-y-auto overflow-x-hidden ${
          isCollapsed ? 'flex flex-col items-center' : 'pr-0.5'
        }`}
      >
        {/* Brand Row */}
        <div
          className={`flex items-center ${
            isCollapsed ? 'flex-col gap-2.5' : 'justify-between px-1'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <BrandLogo size="sm" />
            {!isCollapsed && (
              <div>
                <div className="text-sm font-bold tracking-tight text-stone-900 dark:text-white">
                  Dr. GForm
                </div>
                <div className="text-[10px] font-medium text-stone-500 dark:text-zinc-400">
                  Control Room
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            {!isCollapsed && (
              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 transition hover:bg-stone-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                title={`Theme: ${
                  theme === 'light'
                    ? 'Light'
                    : theme === 'dark'
                    ? 'Dark'
                    : 'Dim (Night)'
                } — click to switch`}
                aria-label="Cycle theme mode (Light, Dark, Dim)"
              >
                {theme === 'light' ? (
                  <Sun className="h-3.5 w-3.5 text-amber-500" />
                ) : theme === 'dark' ? (
                  <Moon className="h-3.5 w-3.5 text-indigo-300" />
                ) : (
                  <MoonStar className="h-3.5 w-3.5 text-emerald-400" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onToggleCollapse}
              className="hidden h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 transition hover:bg-stone-100 lg:inline-flex dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="h-3.5 w-3.5" />
              ) : (
                <PanelLeftClose className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onSetMobileOpen(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-stone-500 hover:bg-stone-200 lg:hidden dark:text-zinc-400 dark:hover:bg-zinc-800"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Status Views */}
        <div
          className={`w-full space-y-1 ${
            isCollapsed
              ? 'flex flex-col items-center border-t border-stone-200/80 pt-3 dark:border-zinc-800/80'
              : ''
          }`}
        >
          {!isCollapsed && (
            <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-stone-400 dark:text-zinc-500">
              Views
            </div>
          )}
          {(
            [
              { id: 'all', label: 'All Forms', icon: FileText },
              { id: 'accepting', label: 'Accepting', icon: CheckCircle2 },
              { id: 'closed', label: 'Closed', icon: Lock },
              { id: 'legacy', label: 'Legacy', icon: AlertTriangle },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = statusFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={
                  isCollapsed
                    ? `${item.label} (${statusCounts[item.id]})`
                    : undefined
                }
                onClick={() => {
                  onSelectPage('dashboard');
                  onSelectStatus(item.id);
                  onSetMobileOpen(false);
                }}
                className={`flex items-center text-xs font-medium transition ${
                  isCollapsed
                    ? 'h-9 w-9 justify-center rounded-xl'
                    : 'w-full justify-between rounded-lg px-2.5 py-1.5'
                } ${
                  active
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-stone-700 hover:bg-stone-200/60 dark:text-zinc-300 dark:hover:bg-zinc-900'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  {!isCollapsed && item.label}
                </span>
                {!isCollapsed && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-stone-200/80 text-stone-600 dark:bg-zinc-800 dark:text-zinc-400'
                    }`}
                  >
                    {statusCounts[item.id]}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Connected Google Accounts */}
        <div
          className={`w-full space-y-1.5 ${
            isCollapsed
              ? 'flex flex-col items-center border-t border-stone-200/80 pt-3 dark:border-zinc-800/80'
              : ''
          }`}
        >
          {isCollapsed ? (
            <button
              type="button"
              onClick={onConnectNew}
              disabled={isConnecting}
              title={`Link Google Account (${accounts.length} connected)`}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-dashed border-emerald-500/60 bg-emerald-50/70 text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50 dark:bg-emerald-500/10 dark:text-emerald-300"
            >
              <PlugConnectedIcon size={16} />
            </button>
          ) : (
            <>
              <div className="flex items-center justify-between px-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 dark:text-zinc-500">
                  Accounts ({accounts.length})
                </span>
                <button
                  type="button"
                  onClick={onConnectNew}
                  disabled={isConnecting}
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100/70 disabled:opacity-50 dark:text-emerald-400 dark:hover:bg-emerald-500/15"
                >
                  <PlugConnectedIcon size={13} /> Link
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onSelectPage('dashboard');
                  onSelectAccount('all');
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  selectedAccount === 'all'
                    ? 'bg-stone-200/80 text-stone-900 dark:bg-zinc-800 dark:text-white'
                    : 'text-stone-600 hover:bg-stone-200/50 dark:text-zinc-400 dark:hover:bg-zinc-900'
                }`}
              >
                <span>All Connected Accounts</span>
                <span className="text-[10px] opacity-70">{accounts.length}</span>
              </button>

              <div className="space-y-1">
                {accounts.map((acc) => {
                  const isSelected = selectedAccount === acc.email;
                  const isExpired = acc.status !== 'active';
                  return (
                    <div
                      key={acc.email}
                      className={`group flex items-center justify-between rounded-lg px-2 py-1.5 text-xs transition ${
                        isSelected
                          ? 'bg-stone-200/80 text-stone-900 dark:bg-zinc-800 dark:text-white'
                          : 'text-stone-600 hover:bg-stone-200/50 dark:text-zinc-400 dark:hover:bg-zinc-900'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectAccount(acc.email)}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left"
                      >
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            isExpired ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          title={isExpired ? 'Session expired' : 'Active'}
                        />
                        <span className="truncate font-medium">
                          {acc.email}
                        </span>
                      </button>
                      <div className="flex items-center gap-0.5">
                        {isExpired && (
                          <button
                            type="button"
                            onClick={() => onReconnect(acc.email)}
                            disabled={isConnecting}
                            title="Reconnect"
                            className="rounded p-1 text-amber-600 hover:bg-amber-100 dark:text-amber-400 dark:hover:bg-zinc-700"
                          >
                            <RefreshCw className="h-3 w-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onRemoveAccount(acc.email)}
                          title={`Unlink ${acc.email}`}
                          className="rounded p-1 text-stone-400 opacity-0 transition hover:text-rose-600 group-hover:opacity-100 dark:text-zinc-500 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Smart Tags */}
        {!isCollapsed && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 dark:text-zinc-500">
                Smart Tags
              </span>
              <button
                type="button"
                onClick={onOpenTagManager}
                className="rounded px-1.5 py-0.5 text-[11px] font-semibold text-stone-500 hover:bg-stone-200/70 hover:text-stone-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                Manage
              </button>
            </div>
            <div className="flex flex-wrap gap-1 px-1">
              <button
                type="button"
                onClick={() => onSelectTag('all')}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                  tagFilter === 'all'
                    ? 'bg-stone-900 text-white dark:bg-white dark:text-zinc-950'
                    : 'bg-stone-200/70 text-stone-600 hover:bg-stone-200 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800'
                }`}
              >
                All
              </button>
              {tags.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTag(tagFilter === t.id ? 'all' : t.id)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                    tagFilter === t.id
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-2xs'
                      : TAG_PILL_COLORS[t.color] ??
                        'border-stone-200 bg-stone-100 text-stone-700 hover:bg-stone-200 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                  }`}
                >
                  <Tag className="h-2.5 w-2.5 opacity-80" />
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Workspace Tools */}
        <div
          className={`w-full space-y-1 ${
            isCollapsed
              ? 'flex flex-col items-center border-t border-stone-200/80 pt-3 dark:border-zinc-800/80'
              : ''
          }`}
        >
          {!isCollapsed && (
            <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-stone-400 dark:text-zinc-500">
              Tools &amp; Setup
            </div>
          )}

          <button
            type="button"
            onClick={onOpenAiSetup}
            title={isCollapsed ? 'AI Assistant' : undefined}
            className={`flex items-center text-xs font-medium text-stone-700 transition hover:bg-stone-200/60 dark:text-zinc-300 dark:hover:bg-zinc-900 ${
              isCollapsed
                ? 'h-9 w-9 justify-center rounded-xl'
                : 'w-full justify-between rounded-lg px-2.5 py-1.5'
            }`}
          >
            <span className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              {!isCollapsed && 'AI Assistant'}
            </span>
            {!isCollapsed && (
              <span
                className={`h-2 w-2 rounded-full ${
                  aiConfig.provider !== 'none' || aiConfig.localModelDownloaded
                    ? 'bg-emerald-500'
                    : 'bg-stone-300 dark:bg-zinc-700'
                }`}
              />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenTemplates}
            title={isCollapsed ? 'Form Templates' : undefined}
            className={`flex items-center gap-2 text-xs font-medium text-stone-700 transition hover:bg-stone-200/60 dark:text-zinc-300 dark:hover:bg-zinc-900 ${
              isCollapsed
                ? 'h-9 w-9 justify-center rounded-xl'
                : 'w-full rounded-lg px-2.5 py-1.5'
            }`}
          >
            <LayoutTemplate className="h-4 w-4 text-sky-600 dark:text-sky-400" />
            {!isCollapsed && 'Form Templates'}
          </button>

          <button
            type="button"
            onClick={onOpenHodModal}
            title={isCollapsed ? 'HOD View-Only Sheet' : undefined}
            className={`flex items-center gap-2 text-xs font-medium text-stone-700 transition hover:bg-stone-200/60 dark:text-zinc-300 dark:hover:bg-zinc-900 ${
              isCollapsed
                ? 'h-9 w-9 justify-center rounded-xl'
                : 'w-full rounded-lg px-2.5 py-1.5'
            }`}
          >
            <Share2 className="h-4 w-4 text-teal-600 dark:text-teal-400" />
            {!isCollapsed && 'HOD View-Only Sheet'}
          </button>

          <button
            type="button"
            onClick={onOpenAppsScript}
            title={isCollapsed ? 'Apps Script Automation' : undefined}
            className={`flex items-center gap-2 text-xs font-medium text-stone-700 transition hover:bg-stone-200/60 dark:text-zinc-300 dark:hover:bg-zinc-900 ${
              isCollapsed
                ? 'h-9 w-9 justify-center rounded-xl'
                : 'w-full rounded-lg px-2.5 py-1.5'
            }`}
          >
            <Code2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            {!isCollapsed && 'Apps Script Automation'}
          </button>

          <button
            type="button"
            onClick={onOpenSetup}
            title={isCollapsed ? 'Google Client ID' : undefined}
            className={`flex items-center text-xs font-medium text-stone-700 transition hover:bg-stone-200/60 dark:text-zinc-300 dark:hover:bg-zinc-900 ${
              isCollapsed
                ? 'h-9 w-9 justify-center rounded-xl'
                : 'w-full justify-between rounded-lg px-2.5 py-1.5'
            }`}
          >
            <span className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-stone-500 dark:text-zinc-400" />
              {!isCollapsed && 'Google Client ID'}
            </span>
            {!isCollapsed && (
              <span
                className={`h-2 w-2 rounded-full ${
                  hasClientId ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
            )}
          </button>

          {!isCollapsed && (
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <button
                type="button"
                onClick={onExportBackup}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-[11px] font-medium text-stone-700 hover:bg-stone-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <Download className="h-3 w-3" /> Backup
              </button>
              <button
                type="button"
                onClick={onTriggerImport}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-[11px] font-medium text-stone-700 hover:bg-stone-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <Upload className="h-3 w-3" /> Import
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sidebar Footer */}
      {isCollapsed ? (
        <div className="mt-4 flex flex-col items-center gap-2.5 border-t border-stone-200/80 pt-3 dark:border-zinc-800/80">
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-600 transition hover:bg-stone-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            title={`Theme: ${
              theme === 'light'
                ? 'Light'
                : theme === 'dark'
                ? 'Dark'
                : 'Dim (Night)'
            } — click to switch`}
            aria-label="Cycle theme mode (Light, Dark, Dim)"
          >
            {theme === 'light' ? (
              <Sun className="h-4 w-4 text-amber-500" />
            ) : theme === 'dark' ? (
              <Moon className="h-4 w-4 text-indigo-300" />
            ) : (
              <MoonStar className="h-4 w-4 text-emerald-400" />
            )}
          </button>
          <div
            title="100% Browser-Only — Zero Server"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-100 to-teal-50 text-emerald-700 dark:border-emerald-500/30 dark:from-emerald-500/20 dark:to-teal-500/10 dark:text-emerald-300"
          >
            <ShieldCheck className="h-4 w-4" />
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-emerald-200/90 bg-gradient-to-br from-emerald-50 via-teal-50/70 to-white p-3 text-[11px] shadow-2xs dark:border-emerald-500/30 dark:from-emerald-500/15 dark:via-teal-500/10 dark:to-zinc-900">
          <div className="flex items-center gap-2 font-bold text-emerald-900 dark:text-emerald-200">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-2xs">
              <ShieldCheck className="h-3.5 w-3.5" />
            </span>
            100% Browser-Only
          </div>
          <p className="mt-1.5 text-[10px] leading-snug text-emerald-800/80 dark:text-emerald-300/80">
            Zero backend. Tokens stay in your browser session.
          </p>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Rail */}
      <aside
        className={`hidden shrink-0 border-r border-stone-300/90 shadow-xs transition-all duration-200 lg:block dark:border-zinc-700/80 ${
          collapsed ? 'w-[68px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{navContent(collapsed)}</div>
      </aside>

      {/* Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => onSetMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-stone-300/90 shadow-xl dark:border-zinc-700/80">
            {navContent(false)}
          </aside>
        </div>
      )}
    </>
  );
}
