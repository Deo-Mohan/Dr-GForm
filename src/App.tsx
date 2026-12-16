import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Layers,
  LayoutGrid,
  List,
  RefreshCw,
  Search,
  Sparkles,
  Users,
  WifiOff,
} from 'lucide-react';
import { AiInsightsModal } from './components/AiInsightsModal';
import { AiSetupModal } from './components/AiSetupModal';
import { AppsScriptModal } from './components/AppsScriptModal';
import { Backdrop } from './components/Backdrop';
import { Footer } from './components/Footer';
import { FormCard } from './components/FormCard';
import { FormTable } from './components/FormTable';
import { HodShareModal } from './components/HodShareModal';
import { OnboardingGuide } from './components/OnboardingGuide';
import { SetupModal } from './components/SetupModal';
import { Sidebar } from './components/Sidebar';
import { TagManagerModal } from './components/TagManagerModal';
import {
  autoTagFormsWithCloudAi,
  summarizeResponsesWithCloudAi,
} from './lib/cloudAi';
import { buildResponsesCsv, downloadCsvFile } from './lib/csvExport';
import {
  fetchFormFullResponses,
  setFormAcceptingResponses,
  syncAccountForms,
  syncSingleForm,
  TokenExpiredError,
  type FullFormResponseRow,
} from './lib/googleApi';
import {
  requestGoogleAccountToken,
  revokeGoogleToken,
} from './lib/googleAuth';
import {
  createSummarySpreadsheet,
  writeSummaryToSpreadsheet,
} from './lib/googleSheets';
import {
  classifyFormsLocally,
  summarizeResponsesLocally,
} from './lib/localMl';
import { sanitizeResponsesForAi } from './lib/piiSanitizer';
import { attachProvenanceWatermark } from './lib/provenance';
import {
  exportConfigBackup,
  importConfigBackup,
  loadAccounts,
  loadAiConfig,
  loadCachedForms,
  loadConfig,
  saveAccounts,
  saveAiConfig,
  saveCachedForms,
  saveConfig,
} from './lib/storage';
import { applyTheme, getInitialTheme, type ThemeMode } from './lib/theme';
import { DevelopersPage } from './pages/DevelopersPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { GuidePage } from './pages/GuidePage';
import { PrivacyPage } from './pages/PrivacyPage';
import type { AiConfig, AiFormDigest } from './types/ai';
import type {
  AppConfig,
  AppPage,
  FormAcceptingStatus,
  FormRecord,
  LinkedAccount,
  SyncProgress,
  TagDefinition,
} from './types/gform';

function getInitialPage(): AppPage {
  if (typeof window === 'undefined') return 'dashboard';
  const hash = window.location.hash.replace('#', '');
  if (
    hash === 'features' ||
    hash === 'guide' ||
    hash === 'developers' ||
    hash === 'privacy'
  ) {
    return hash;
  }
  return 'dashboard';
}

export function App() {
  const [activePage, setActivePage] = useState<AppPage>(() => getInitialPage());
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [config, setConfig] = useState<AppConfig>(() => loadConfig());
  const [aiConfig, setAiConfig] = useState<AiConfig>(() => loadAiConfig());
  const [accounts, setAccounts] = useState<LinkedAccount[]>(() => loadAccounts());
  const [forms, setForms] = useState<FormRecord[]>(() => loadCachedForms());

  const [selectedAccount, setSelectedAccount] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | FormAcceptingStatus>('all');
  const [tagFilter, setTagFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'modified' | 'responses' | 'title'>('modified');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [isTagManagerOpen, setIsTagManagerOpen] = useState(false);
  const [isHodModalOpen, setIsHodModalOpen] = useState(false);
  const [isAppsScriptOpen, setIsAppsScriptOpen] = useState(false);
  const [isAiSetupOpen, setIsAiSetupOpen] = useState(false);
  const [aiInsightsForm, setAiInsightsForm] = useState<FormRecord | null>(null);
  const [aiDigest, setAiDigest] = useState<AiFormDigest | null>(null);
  const [aiInsightsLoading, setAiInsightsLoading] = useState(false);
  const [aiInsightsError, setAiInsightsError] = useState<string | null>(null);
  const [isAutoTagging, setIsAutoTagging] = useState(false);
  const [isSyncingHodSheet, setIsSyncingHodSheet] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [togglingFormId, setTogglingFormId] = useState<string | null>(null);
  const [exportingFormId, setExportingFormId] = useState<string | null>(null);
  const [refreshingFormId, setRefreshingFormId] = useState<string | null>(null);
  const [isBulkExporting, setIsBulkExporting] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [bannerError, setBannerError] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [syncProgress, setSyncProgress] = useState<SyncProgress>({
    isSyncing: false,
    completedForms: 0,
    totalForms: 0,
  });

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    attachProvenanceWatermark();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const onHashChange = () => setActivePage(getInitialPage());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateToPage = (page: AppPage) => {
    setActivePage(page);
    if (typeof window !== 'undefined') {
      window.location.hash = page === 'dashboard' ? '' : page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const updateConfig = (updater: (prev: AppConfig) => AppConfig) => {
    setConfig((prev) => {
      const next = updater(prev);
      saveConfig(next);
      return next;
    });
  };

  const markAccountExpired = (email: string) => {
    setAccounts((prev) => {
      const updated = prev.map((a) =>
        a.email === email ? { ...a, status: 'expired' as const } : a
      );
      saveAccounts(updated);
      return updated;
    });
  };

  const syncSingleAccount = async (account: LinkedAccount) => {
    setSyncProgress({
      isSyncing: true,
      currentAccount: account.email,
      completedForms: 0,
      totalForms: 0,
    });
    setBannerError(null);

    try {
      const fetched = await syncAccountForms(account, (completed, total) => {
        setSyncProgress({
          isSyncing: true,
          currentAccount: account.email,
          completedForms: completed,
          totalForms: total,
        });
      });

      setForms((prev) => {
        const others = prev.filter((f) => f.accountEmail !== account.email);
        const merged = [...others, ...fetched].sort(
          (a, b) =>
            new Date(b.modifiedTime).getTime() -
            new Date(a.modifiedTime).getTime()
        );
        saveCachedForms(merged);
        return merged;
      });

      setAccounts((prev) => {
        const updated = prev.map((a) =>
          a.email === account.email
            ? { ...a, lastSyncedAt: Date.now(), formCount: fetched.length }
            : a
        );
        saveAccounts(updated);
        return updated;
      });
    } catch (err) {
      if (err instanceof TokenExpiredError) {
        markAccountExpired(account.email);
        setBannerError(
          `Session expired for ${account.email}. Click "Reconnect" in the sidebar.`
        );
      } else {
        setBannerError(
          err instanceof Error ? err.message : 'Failed to sync forms.'
        );
      }
    } finally {
      setSyncProgress({
        isSyncing: false,
        completedForms: 0,
        totalForms: 0,
      });
    }
  };

  const handleConnectAccount = async (loginHint?: string) => {
    if (!config.googleClientId) {
      setIsSetupOpen(true);
      return;
    }

    setIsConnecting(true);
    setBannerError(null);
    try {
      const linked = await requestGoogleAccountToken(config.googleClientId, {
        loginHint,
      });

      setAccounts((prev) => {
        const existingIndex = prev.findIndex((a) => a.email === linked.email);
        const next =
          existingIndex >= 0
            ? prev.map((a, idx) => (idx === existingIndex ? linked : a))
            : [...prev, linked];
        saveAccounts(next);
        return next;
      });

      await syncSingleAccount(linked);
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Unable to connect Google account.'
      );
    } finally {
      setIsConnecting(false);
    }
  };

  const handleRemoveAccount = (email: string) => {
    const target = accounts.find((a) => a.email === email);
    if (target?.accessToken) {
      revokeGoogleToken(target.accessToken);
    }

    setAccounts((prev) => {
      const next = prev.filter((a) => a.email !== email);
      saveAccounts(next);
      return next;
    });

    setForms((prev) => {
      const next = prev.filter((f) => f.accountEmail !== email);
      saveCachedForms(next);
      return next;
    });

    if (selectedAccount === email) {
      setSelectedAccount('all');
    }
  };

  const handleSyncAll = async () => {
    const activeAccounts = accounts.filter(
      (a) => a.status === 'active' && a.expiresAt > Date.now()
    );
    if (activeAccounts.length === 0) {
      setBannerError(
        'No active account sessions to sync. Link or reconnect an account in the sidebar.'
      );
      return;
    }

    for (const acc of activeAccounts) {
      await syncSingleAccount(acc);
    }
  };

  const handleToggleFormTag = (formId: string, tagId: string) => {
    updateConfig((prev) => {
      const current = prev.formTags[formId] ?? [];
      const nextTags = current.includes(tagId)
        ? current.filter((id) => id !== tagId)
        : [...current, tagId];
      return {
        ...prev,
        formTags: {
          ...prev.formTags,
          [formId]: nextTags,
        },
      };
    });
  };

  const handleAddTag = (tag: TagDefinition) => {
    updateConfig((prev) => ({
      ...prev,
      tags: [...prev.tags, tag],
    }));
  };

  const handleDeleteTag = (tagId: string) => {
    updateConfig((prev) => {
      const nextFormTags: Record<string, string[]> = {};
      for (const [formId, ids] of Object.entries(prev.formTags)) {
        nextFormTags[formId] = ids.filter((id) => id !== tagId);
      }
      return {
        ...prev,
        tags: prev.tags.filter((t) => t.id !== tagId),
        formTags: nextFormTags,
      };
    });
    if (tagFilter === tagId) {
      setTagFilter('all');
    }
  };

  const handleExportBackup = () => {
    const json = exportConfigBackup(config);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dr-gform-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      updateConfig((prev) => importConfigBackup(text, prev));
      setBannerError(null);
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Failed to import backup JSON.'
      );
    }
  };

  const handleToggleAccepting = async (form: FormRecord) => {
    const account = accounts.find((a) => a.email === form.accountEmail);
    if (!account || account.status !== 'active' || !account.accessToken) {
      setBannerError(
        `Session expired for ${form.accountEmail}. Reconnect to update form status.`
      );
      return;
    }

    const nextAccepting = form.acceptingStatus !== 'accepting';
    setTogglingFormId(form.id);
    setBannerError(null);

    try {
      await setFormAcceptingResponses(account.accessToken, form.id, nextAccepting);
      setForms((prev) => {
        const updated = prev.map((f) =>
          f.id === form.id
            ? {
                ...f,
                acceptingStatus: (nextAccepting
                  ? 'accepting'
                  : 'closed') as FormAcceptingStatus,
              }
            : f
        );
        saveCachedForms(updated);
        return updated;
      });
    } catch (err) {
      if (err instanceof TokenExpiredError) {
        markAccountExpired(account.email);
        setBannerError(
          `Session expired for ${account.email}. Reconnect and try again.`
        );
      } else {
        setBannerError(
          err instanceof Error ? err.message : 'Unable to toggle form status.'
        );
      }
    } finally {
      setTogglingFormId(null);
    }
  };

  const handleExportSingleCsv = async (form: FormRecord) => {
    const account = accounts.find((a) => a.email === form.accountEmail);
    if (!account || account.status !== 'active' || !account.accessToken) {
      setBannerError(
        `Session expired for ${form.accountEmail}. Reconnect to export responses.`
      );
      return;
    }

    setExportingFormId(form.id);
    setBannerError(null);

    try {
      const { headers, rows } = await fetchFormFullResponses(
        account.accessToken,
        form
      );
      const csv = buildResponsesCsv(headers, rows, false);
      const safeTitle = form.title.replace(/[^a-z0-9-_]+/gi, '_').slice(0, 50);
      downloadCsvFile(`${safeTitle || 'form'}-responses.csv`, csv);
    } catch (err) {
      if (err instanceof TokenExpiredError) {
        markAccountExpired(account.email);
        setBannerError(
          `Session expired for ${account.email}. Reconnect to export.`
        );
      } else {
        setBannerError(
          err instanceof Error ? err.message : 'Failed to export CSV.'
        );
      }
    } finally {
      setExportingFormId(null);
    }
  };

  const handleExportMergedCsv = async () => {
    const activeForms = filteredForms.filter((f) => {
      const acc = accounts.find((a) => a.email === f.accountEmail);
      return Boolean(acc && acc.status === 'active' && acc.accessToken);
    });

    if (activeForms.length === 0) {
      setBannerError(
        'No visible forms have an active Google session. Reconnect at least one account to export.'
      );
      return;
    }

    setIsBulkExporting(true);
    setBannerError(null);

    try {
      const mergedHeaders: string[] = [];
      const mergedRows: FullFormResponseRow[] = [];

      for (const form of activeForms) {
        const acc = accounts.find((a) => a.email === form.accountEmail)!;
        const { headers, rows } = await fetchFormFullResponses(
          acc.accessToken,
          form
        );
        for (const h of headers) {
          if (!mergedHeaders.includes(h)) {
            mergedHeaders.push(h);
          }
        }
        mergedRows.push(...rows);
      }

      const csv = buildResponsesCsv(mergedHeaders, mergedRows, true);
      downloadCsvFile(
        `dr-gform-merged-${new Date().toISOString().slice(0, 10)}.csv`,
        csv
      );
    } catch (err) {
      if (err instanceof TokenExpiredError) {
        setBannerError(
          'An account session expired during export. Please reconnect and try again.'
        );
      } else {
        setBannerError(
          err instanceof Error ? err.message : 'Failed to export merged CSV.'
        );
      }
    } finally {
      setIsBulkExporting(false);
    }
  };

  const handleSyncHodSheet = async (ownerEmail: string, sheetId?: string) => {
    const account = accounts.find((a) => a.email === ownerEmail);
    if (!account || account.status !== 'active' || !account.accessToken) {
      setBannerError(`Session expired for ${ownerEmail}. Please reconnect.`);
      return;
    }

    setIsSyncingHodSheet(true);
    setBannerError(null);

    try {
      let targetSheetId = sheetId || config.hodSummarySheetId;
      if (!targetSheetId) {
        const created = await createSummarySpreadsheet(account.accessToken);
        targetSheetId = created.spreadsheetId;
      }

      await writeSummaryToSpreadsheet(
        account.accessToken,
        targetSheetId,
        filteredForms,
        config.formTags,
        config.tags
      );

      updateConfig((prev) => ({ ...prev, hodSummarySheetId: targetSheetId }));
    } catch (err) {
      if (err instanceof TokenExpiredError) {
        markAccountExpired(ownerEmail);
        setBannerError(`Session expired for ${ownerEmail}. Reconnect and retry.`);
      } else {
        setBannerError(
          err instanceof Error
            ? err.message
            : 'Failed to sync HOD Summary Sheet.'
        );
      }
    } finally {
      setIsSyncingHodSheet(false);
    }
  };

  const handleRefreshSingleForm = async (form: FormRecord) => {
    const account = accounts.find((a) => a.email === form.accountEmail);
    if (!account || account.status !== 'active' || !account.accessToken) {
      setBannerError(
        `Session expired for ${form.accountEmail}. Reconnect to refresh this form.`
      );
      return;
    }

    setRefreshingFormId(form.id);
    setBannerError(null);
    try {
      const updated = await syncSingleForm(account, form.id);
      setForms((prev) => {
        const next = prev.map((f) => (f.id === form.id ? updated : f));
        saveCachedForms(next);
        return next;
      });
    } catch (err) {
      if (err instanceof TokenExpiredError) {
        markAccountExpired(account.email);
        setBannerError(`Session expired for ${account.email}. Reconnect and retry.`);
      } else {
        setBannerError(
          err instanceof Error ? err.message : 'Failed to refresh form.'
        );
      }
    } finally {
      setRefreshingFormId(null);
    }
  };

  const handleClearAllData = () => {
    for (const acc of accounts) {
      if (acc.accessToken) {
        revokeGoogleToken(acc.accessToken);
      }
    }
    localStorage.clear();
    sessionStorage.clear();
    setAccounts([]);
    setForms([]);
    setConfig(loadConfig());
    setAiConfig(loadAiConfig());
    setSelectedAccount('all');
    setBannerError(null);
  };

  const handleSaveAiConfig = (next: AiConfig) => {
    setAiConfig(next);
    saveAiConfig(next);
  };

  const handleAnalyzeAi = async (form: FormRecord) => {
    const canUseOffline = aiConfig.localModelDownloaded;
    if (aiConfig.provider === 'none' && !canUseOffline) {
      setIsAiSetupOpen(true);
      return;
    }

    const account = accounts.find((a) => a.email === form.accountEmail);
    if (!account || account.status !== 'active' || !account.accessToken) {
      setBannerError(
        `Session expired for ${form.accountEmail}. Reconnect to run AI Insights.`
      );
      return;
    }

    setAiInsightsForm(form);
    setAiDigest(null);
    setAiInsightsError(null);
    setAiInsightsLoading(true);

    try {
      const { headers, rows } = await fetchFormFullResponses(
        account.accessToken,
        form
      );
      const sanitized = sanitizeResponsesForAi(headers, rows);

      if (aiConfig.provider === 'local' || aiConfig.provider === 'none') {
        const digest = await summarizeResponsesLocally(form.title, sanitized);
        setAiDigest(digest);
        return;
      }

      try {
        const digest = await summarizeResponsesWithCloudAi(
          aiConfig,
          form.title,
          sanitized
        );
        setAiDigest(digest);
      } catch (cloudErr) {
        if (canUseOffline) {
          const fallbackDigest = await summarizeResponsesLocally(
            form.title,
            sanitized
          );
          setAiDigest({
            ...fallbackDigest,
            providerLabel: `Offline Fallback (~23 MB) — Cloud AI unavailable (${
              cloudErr instanceof Error ? cloudErr.message : 'limit reached'
            })`,
          });
        } else {
          throw cloudErr;
        }
      }
    } catch (err) {
      if (err instanceof TokenExpiredError) {
        markAccountExpired(account.email);
      }
      setAiInsightsError(
        err instanceof Error ? err.message : 'Failed to generate AI Insights.'
      );
    } finally {
      setAiInsightsLoading(false);
    }
  };

  const handleAiAutoTag = async () => {
    const canUseOffline = aiConfig.localModelDownloaded;
    if (aiConfig.provider === 'none' && !canUseOffline) {
      setIsAiSetupOpen(true);
      return;
    }
    if (filteredForms.length === 0) return;

    setIsAutoTagging(true);
    setBannerError(null);
    try {
      let assignments: Record<string, string[]>;
      if (aiConfig.provider === 'local' || aiConfig.provider === 'none') {
        assignments = await classifyFormsLocally(filteredForms, config.tags);
      } else {
        try {
          assignments = await autoTagFormsWithCloudAi(
            aiConfig,
            filteredForms,
            config.tags
          );
        } catch (cloudErr) {
          if (canUseOffline) {
            assignments = await classifyFormsLocally(
              filteredForms,
              config.tags
            );
            setBannerError(
              `Cloud AI limit/error (${
                cloudErr instanceof Error ? cloudErr.message : 'unavailable'
              }) — completed Auto-Tag using your Offline Model.`
            );
          } else {
            throw cloudErr;
          }
        }
      }

      updateConfig((prev) => {
        const merged = { ...prev.formTags };
        for (const [formId, tagIds] of Object.entries(assignments)) {
          const existing = merged[formId] ?? [];
          merged[formId] = Array.from(new Set([...existing, ...tagIds]));
        }
        return { ...prev, formTags: merged };
      });
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'AI Auto-Tagging failed.'
      );
    } finally {
      setIsAutoTagging(false);
    }
  };

  const q = searchQuery.trim().toLowerCase();
  const baseAccountForms = forms.filter((form) =>
    selectedAccount === 'all' ? true : form.accountEmail === selectedAccount
  );

  const statusCounts = {
    all: baseAccountForms.length,
    accepting: baseAccountForms.filter((f) => f.acceptingStatus === 'accepting')
      .length,
    closed: baseAccountForms.filter((f) => f.acceptingStatus === 'closed').length,
    legacy: baseAccountForms.filter((f) => f.acceptingStatus === 'legacy').length,
  };

  const filteredForms = baseAccountForms
    .filter((form) => {
      if (statusFilter !== 'all' && form.acceptingStatus !== statusFilter) {
        return false;
      }
      if (tagFilter !== 'all') {
        const assigned = config.formTags[form.id] ?? [];
        if (!assigned.includes(tagFilter)) return false;
      }
      if (q) {
        const matchesTitle = form.title.toLowerCase().includes(q);
        const matchesEmail = form.accountEmail.toLowerCase().includes(q);
        if (!matchesTitle && !matchesEmail) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'responses') return b.responseCount - a.responseCount;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return (
        new Date(b.modifiedTime).getTime() - new Date(a.modifiedTime).getTime()
      );
    });

  const maxResponses = filteredForms.reduce(
    (max, f) => Math.max(max, f.responseCount),
    0
  );

  const stats = {
    totalForms: filteredForms.length,
    totalResponses: filteredForms.reduce((sum, f) => sum + f.responseCount, 0),
    acceptingCount: filteredForms.filter(
      (f) => f.acceptingStatus === 'accepting'
    ).length,
    linkedAccounts: accounts.length,
  };

  const acceptingPct =
    stats.totalForms > 0
      ? Math.round((stats.acceptingCount / stats.totalForms) * 100)
      : 0;

  return (
    <div className="relative flex min-h-screen overflow-x-clip bg-[#FAF9F6] text-stone-900 transition-colors duration-200 dark:bg-zinc-950 dark:text-zinc-100">
      <Backdrop />
      <input
        ref={importInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleImportBackup}
        className="hidden"
      />

      <Sidebar
        onSelectPage={navigateToPage}
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
        }
        accounts={accounts}
        selectedAccount={selectedAccount}
        onSelectAccount={setSelectedAccount}
        onConnectNew={() => handleConnectAccount()}
        onReconnect={(email) => handleConnectAccount(email)}
        onRemoveAccount={handleRemoveAccount}
        isConnecting={isConnecting}
        statusFilter={statusFilter}
        onSelectStatus={setStatusFilter}
        statusCounts={statusCounts}
        tags={config.tags}
        tagFilter={tagFilter}
        onSelectTag={setTagFilter}
        onOpenTagManager={() => setIsTagManagerOpen(true)}
        hasClientId={Boolean(config.googleClientId)}
        aiConfig={aiConfig}
        onOpenSetup={() => setIsSetupOpen(true)}
        onOpenAiSetup={() => setIsAiSetupOpen(true)}
        onOpenHodModal={() => setIsHodModalOpen(true)}
        onOpenAppsScript={() => setIsAppsScriptOpen(true)}
        onExportBackup={handleExportBackup}
        onTriggerImport={() => importInputRef.current?.click()}
        mobileOpen={mobileSidebarOpen}
        onSetMobileOpen={setMobileSidebarOpen}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
      />

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Sleek Single-Row Top Navbar */}
        <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-[#FAF9F6]/85 px-4 py-2.5 backdrop-blur-md sm:px-6 dark:border-zinc-800/80 dark:bg-zinc-950/85">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            {/* Animated Page Navigation Pills */}
            <nav
              aria-label="Primary pages"
              className="inline-flex items-center gap-0.5 overflow-x-auto rounded-xl border border-stone-200/90 bg-stone-100/90 p-1 dark:border-zinc-800 dark:bg-zinc-900/90"
            >
              {(
                [
                  { id: 'dashboard', label: 'Dashboard' },
                  { id: 'features', label: 'Features' },
                  { id: 'guide', label: 'Guide' },
                  { id: 'developers', label: 'Developer' },
                  { id: 'privacy', label: 'Privacy' },
                ] as const
              ).map((tab) => {
                const isActive = activePage === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => navigateToPage(tab.id)}
                    className={`relative rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'text-stone-900 dark:text-white'
                        : 'text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-lg bg-white shadow-xs dark:bg-zinc-800"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Right Status & Primary Sync CTA */}
            <div className="flex shrink-0 items-center gap-2.5">
              <div className="hidden items-center gap-1.5 rounded-full border border-stone-200/90 bg-white/90 px-3 py-1 text-[11px] font-medium text-stone-600 sm:inline-flex dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                <span
                  className={`h-2 w-2 rounded-full ${
                    !isOnline
                      ? 'bg-amber-500'
                      : accounts.some((a) => a.status === 'active')
                      ? 'bg-emerald-500'
                      : 'bg-stone-300 dark:bg-zinc-600'
                  }`}
                />
                <span>
                  {!isOnline
                    ? 'Offline'
                    : `${accounts.length} account${
                        accounts.length === 1 ? '' : 's'
                      }`}
                </span>
              </div>

              <button
                type="button"
                onClick={handleSyncAll}
                disabled={!isOnline || syncProgress.isSyncing}
                className="btn-asym inline-flex shrink-0 items-center gap-1.5 bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-500 disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${
                    syncProgress.isSyncing ? 'animate-spin' : ''
                  }`}
                />
                {syncProgress.isSyncing ? 'Syncing...' : 'Sync All'}
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-6 sm:px-6">
          {activePage === 'features' ? (
            <FeaturesPage
              onGoToDashboard={() => navigateToPage('dashboard')}
              onOpenSetup={() => setIsSetupOpen(true)}
            />
          ) : activePage === 'guide' ? (
            <GuidePage
              onOpenSetup={() => setIsSetupOpen(true)}
              onOpenAiSetup={() => setIsAiSetupOpen(true)}
              onOpenAppsScript={() => setIsAppsScriptOpen(true)}
              onGoToDashboard={() => navigateToPage('dashboard')}
            />
          ) : activePage === 'developers' ? (
            <DevelopersPage />
          ) : activePage === 'privacy' ? (
            <PrivacyPage />
          ) : (
            <>
          {/* Offline Banner */}
          {!isOnline && (
            <div className="animate-fade-up flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              <WifiOff className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>
                <strong>You are offline.</strong> Browsing locally cached
                forms and tags—live sync resumes when your connection returns.
              </span>
            </div>
          )}

          {/* Error Banner */}
          {bannerError && (
            <div className="animate-fade-up flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
              <span>{bannerError}</span>
              <button
                type="button"
                onClick={() => setBannerError(null)}
                className="ml-4 font-semibold text-rose-700 hover:underline dark:text-rose-300"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Sync Progress */}
          {syncProgress.isSyncing && (
            <div className="animate-fade-up rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
              <div className="flex items-center justify-between">
                <span>
                  Syncing forms from{' '}
                  <strong>{syncProgress.currentAccount}</strong>...
                </span>
                <span className="font-semibold">
                  {syncProgress.completedForms} / {syncProgress.totalForms || '?'}
                </span>
              </div>
              {syncProgress.totalForms > 0 && (
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-emerald-200/70 dark:bg-zinc-800">
                  <div
                    className="h-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-400"
                    style={{
                      width: `${Math.round(
                        (syncProgress.completedForms /
                          syncProgress.totalForms) *
                          100
                      )}%`,
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Bento KPI Strip */}
          <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            <div className="card-chai rounded-2xl border-t-2 border-t-emerald-500 p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-stone-500 dark:text-zinc-400">
                <span>Visible Forms</span>
                <span className="rounded-lg bg-emerald-100/80 p-1.5 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                  <FileText className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-2 font-mono text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
                {stats.totalForms}
              </p>
            </div>

            <div className="card-chai rounded-2xl border-t-2 border-t-teal-500 p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-stone-500 dark:text-zinc-400">
                <span>Total Responses</span>
                <span className="rounded-lg bg-teal-100/80 p-1.5 text-teal-700 dark:bg-teal-500/15 dark:text-teal-400">
                  <Users className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-2 font-mono text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
                {stats.totalResponses.toLocaleString()}
              </p>
            </div>

            <div className="card-chai rounded-2xl border-t-2 border-t-amber-500 p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-stone-500 dark:text-zinc-400">
                <span>Accepting Now</span>
                <span className="rounded-lg bg-amber-100/80 p-1.5 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <p className="font-mono text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
                  {stats.acceptingCount}
                </p>
                <span className="font-mono text-xs font-bold text-amber-700 dark:text-amber-400">
                  {acceptingPct}%
                </span>
              </div>
            </div>

            <div className="card-chai rounded-2xl border-t-2 border-t-violet-500 p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-stone-500 dark:text-zinc-400">
                <span>Linked Accounts</span>
                <span className="rounded-lg bg-violet-100/80 p-1.5 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400">
                  <Layers className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-2 font-mono text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
                {stats.linkedAccounts}
              </p>
            </div>
          </section>

          {/* Dashboard Workspace Filter & Action Bar */}
          <section className="card-chai flex flex-wrap items-center gap-2.5 rounded-2xl p-3">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400 dark:text-zinc-500" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search forms by title or owner email..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50/80 py-2 pl-10 pr-10 text-xs text-stone-900 placeholder-stone-400 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:placeholder-zinc-500"
              />
              <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-stone-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-stone-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                /
              </kbd>
            </div>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'modified' | 'responses' | 'title')
              }
              className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700 focus:border-emerald-600 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
            >
              <option value="modified">Sort: Last Updated</option>
              <option value="responses">Sort: Most Responses</option>
              <option value="title">Sort: Title A–Z</option>
            </select>

            <div className="inline-flex rounded-xl border border-stone-200 bg-stone-100 p-0.5 dark:border-zinc-800 dark:bg-zinc-950">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  viewMode === 'grid'
                    ? 'bg-white text-stone-900 shadow-2xs dark:bg-zinc-800 dark:text-white'
                    : 'text-stone-500 hover:text-stone-800 dark:text-zinc-400'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" /> Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  viewMode === 'table'
                    ? 'bg-white text-stone-900 shadow-2xs dark:bg-zinc-800 dark:text-white'
                    : 'text-stone-500 hover:text-stone-800 dark:text-zinc-400'
                }`}
              >
                <List className="h-3.5 w-3.5" /> Table
              </button>
            </div>

            <button
              type="button"
              onClick={handleAiAutoTag}
              disabled={isAutoTagging || filteredForms.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-45 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
            >
              <Sparkles
                className={`h-3.5 w-3.5 ${isAutoTagging ? 'animate-spin' : ''}`}
              />
              {isAutoTagging ? 'Tagging...' : 'Auto-Tag'}
            </button>

            <button
              type="button"
              onClick={handleExportMergedCsv}
              disabled={isBulkExporting || filteredForms.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800 transition hover:bg-teal-100 disabled:opacity-45 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-300"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              {isBulkExporting ? 'Merging...' : 'Merged CSV'}
            </button>
          </section>

          {/* Main Forms View or Interactive 3-Step Onboarding */}
          {filteredForms.length > 0 ? (
            viewMode === 'grid' ? (
              <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredForms.map((form) => {
                  const acc = accounts.find(
                    (a) => a.email === form.accountEmail
                  );
                  const isAccountActive = Boolean(
                    acc && acc.status === 'active' && acc.accessToken
                  );
                  return (
                    <FormCard
                      key={form.id}
                      form={form}
                      maxResponses={maxResponses}
                      allTags={config.tags}
                      assignedTagIds={config.formTags[form.id] ?? []}
                      isAccountActive={isAccountActive}
                      isTogglingStatus={togglingFormId === form.id}
                      isExportingCsv={exportingFormId === form.id}
                      isRefreshingForm={refreshingFormId === form.id}
                      onToggleFormTag={handleToggleFormTag}
                      onToggleAccepting={handleToggleAccepting}
                      onExportCsv={handleExportSingleCsv}
                      onRefreshForm={handleRefreshSingleForm}
                      onAnalyzeAi={handleAnalyzeAi}
                    />
                  );
                })}
              </section>
            ) : (
              <FormTable
                forms={filteredForms}
                accounts={accounts}
                allTags={config.tags}
                formTags={config.formTags}
                togglingFormId={togglingFormId}
                exportingFormId={exportingFormId}
                refreshingFormId={refreshingFormId}
                onToggleAccepting={handleToggleAccepting}
                onExportCsv={handleExportSingleCsv}
                onRefreshForm={handleRefreshSingleForm}
                onAnalyzeAi={handleAnalyzeAi}
              />
            )
          ) : accounts.length === 0 ? (
            <OnboardingGuide
              hasClientId={Boolean(config.googleClientId)}
              accountCount={accounts.length}
              hasAiReady={
                aiConfig.provider !== 'none' || aiConfig.localModelDownloaded
              }
              onOpenSetup={() => setIsSetupOpen(true)}
              onConnectAccount={() => handleConnectAccount()}
              onOpenAiSetup={() => setIsAiSetupOpen(true)}
            />
          ) : (
            <section className="animate-fade-up rounded-2xl border border-stone-200 bg-white px-6 py-12 text-center dark:border-zinc-800 dark:bg-zinc-900/60">
              <h3 className="text-sm font-semibold text-stone-900 dark:text-white">
                No forms match your current filters
              </h3>
              <p className="mt-1 text-xs text-stone-500 dark:text-zinc-400">
                Try clearing your search query, status view, or tag filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setTagFilter('all');
                  setSelectedAccount('all');
                }}
                className="mt-4 rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800 dark:bg-white dark:text-zinc-950"
              >
                Reset All Filters
              </button>
            </section>
          )}
            </>
          )}
        </main>

        <Footer
          onSelectPage={navigateToPage}
          onOpenSetup={() => setIsSetupOpen(true)}
          onOpenAiSetup={() => setIsAiSetupOpen(true)}
          onOpenHodModal={() => setIsHodModalOpen(true)}
          onOpenAppsScript={() => setIsAppsScriptOpen(true)}
        />
      </div>

      <SetupModal
        isOpen={isSetupOpen}
        currentClientId={config.googleClientId}
        onSave={(clientId) =>
          updateConfig((prev) => ({ ...prev, googleClientId: clientId }))
        }
        onClearAllData={handleClearAllData}
        onClose={() => setIsSetupOpen(false)}
      />

      <TagManagerModal
        isOpen={isTagManagerOpen}
        tags={config.tags}
        onAddTag={handleAddTag}
        onDeleteTag={handleDeleteTag}
        onClose={() => setIsTagManagerOpen(false)}
      />

      <HodShareModal
        isOpen={isHodModalOpen}
        accounts={accounts}
        existingSheetId={config.hodSummarySheetId}
        visibleFormCount={filteredForms.length}
        isSyncing={isSyncingHodSheet}
        onSyncSheet={handleSyncHodSheet}
        onClearSheetId={() =>
          updateConfig((prev) => ({ ...prev, hodSummarySheetId: undefined }))
        }
        onClose={() => setIsHodModalOpen(false)}
      />

      <AppsScriptModal
        isOpen={isAppsScriptOpen}
        forms={filteredForms}
        onClose={() => setIsAppsScriptOpen(false)}
      />

      <AiSetupModal
        isOpen={isAiSetupOpen}
        aiConfig={aiConfig}
        onSave={handleSaveAiConfig}
        onClose={() => setIsAiSetupOpen(false)}
      />

      <AiInsightsModal
        isOpen={Boolean(aiInsightsForm)}
        formTitle={aiInsightsForm?.title ?? ''}
        isLoading={aiInsightsLoading}
        error={aiInsightsError}
        digest={aiDigest}
        onClose={() => {
          setAiInsightsForm(null);
          setAiDigest(null);
          setAiInsightsError(null);
        }}
      />
    </div>
  );
}

export default App;
