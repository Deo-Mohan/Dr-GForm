import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  BarChart3,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  List,
  Lock,
  LockOpen,
  Menu,
  Moon,
  MoonStar,
  Printer,
  RefreshCw,
  Search,
  Sparkles,
  Sun,
  Timer,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import { AiInsightsModal } from './components/AiInsightsModal';
import { AiSetupModal } from './components/AiSetupModal';
import { AnalyticsPanel } from './components/AnalyticsPanel';
import { AnimatedNumber } from './components/AnimatedNumber';
import { AppsScriptModal } from './components/AppsScriptModal';
import { Backdrop } from './components/Backdrop';
import { BrandLogo } from './components/BrandLogo';
import { Footer } from './components/Footer';
import { FormCard } from './components/FormCard';
import { FormTable } from './components/FormTable';
import { HodShareModal } from './components/HodShareModal';
import { LiveDot } from './components/LiveDot';
import { OnboardingGuide } from './components/OnboardingGuide';
import { PageLoader } from './components/PageLoader';
import { QrCodeModal } from './components/QrCodeModal';
import { ResponseDrawer } from './components/ResponseDrawer';
import { SetupModal } from './components/SetupModal';
import { Sidebar } from './components/Sidebar';
import { FormCardSkeletonGrid } from './components/Skeletons';
import { TagManagerModal } from './components/TagManagerModal';
import { TemplateGalleryModal } from './components/TemplateGalleryModal';
import {
  autoTagFormsWithCloudAi,
  summarizeResponsesWithCloudAi,
} from './lib/cloudAi';
import { buildResponsesCsv, downloadCsvFile } from './lib/csvExport';
import {
  createFormFromTemplate,
  fetchFormFullResponses,
  setFormAcceptingResponses,
  syncAccountForms,
  syncSingleForm,
  TokenExpiredError,
  type FullFormResponseRow,
  type TemplateQuestionSpec,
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
import { openPrintableReport } from './lib/printReport';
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
import {
  applyTheme,
  getInitialTheme,
  getNextTheme,
  type ThemeMode,
} from './lib/theme';
import { DevelopersPage } from './pages/DevelopersPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { GuidePage } from './pages/GuidePage';
import { LandingPage } from './pages/LandingPage';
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
    hash === 'home' ||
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
  const [isInitialLoading, setIsInitialLoading] = useState(true);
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
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [isCreatingTemplate, setIsCreatingTemplate] = useState(false);
  const [isAiSetupOpen, setIsAiSetupOpen] = useState(false);
  const [aiInsightsForm, setAiInsightsForm] = useState<FormRecord | null>(null);
  const [aiDigest, setAiDigest] = useState<AiFormDigest | null>(null);
  const [aiInsightsLoading, setAiInsightsLoading] = useState(false);
  const [aiInsightsError, setAiInsightsError] = useState<string | null>(null);
  const [isAutoTagging, setIsAutoTagging] = useState(false);
  const [selectedFormIds, setSelectedFormIds] = useState<Set<string>>(
    () => new Set()
  );
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [autoRefreshSec, setAutoRefreshSec] = useState<0 | 30 | 60>(0);
  const [showAnalytics, setShowAnalytics] = useState(true);
  const [qrForm, setQrForm] = useState<FormRecord | null>(null);
  const [drawerForm, setDrawerForm] = useState<FormRecord | null>(null);
  const [drawerHeaders, setDrawerHeaders] = useState<string[]>([]);
  const [drawerRows, setDrawerRows] = useState<FullFormResponseRow[]>([]);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [drawerError, setDrawerError] = useState<string | null>(null);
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
    const timer = setTimeout(() => setIsInitialLoading(false), 620);
    return () => clearTimeout(timer);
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

  useEffect(() => {
    if (autoRefreshSec === 0 || !isOnline) return;
    const timer = setInterval(() => {
      const active = accounts.filter(
        (a) => a.status === 'active' && a.expiresAt > Date.now()
      );
      if (active.length > 0 && !syncProgress.isSyncing) {
        void (async () => {
          for (const acc of active) {
            await syncSingleAccount(acc);
          }
        })();
      }
    }, autoRefreshSec * 1000);
    return () => clearInterval(timer);
  });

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

  const handleExportMergedCsv = async (targetForms?: FormRecord[]) => {
    const candidates = targetForms ?? filteredForms;
    const activeForms = candidates.filter((f) => {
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

  const handleToggleSelect = (formId: string) => {
    setSelectedFormIds((prev) => {
      const next = new Set(prev);
      if (next.has(formId)) {
        next.delete(formId);
      } else {
        next.add(formId);
      }
      return next;
    });
  };

  const handleToggleSelectAll = () => {
    const allSelected =
      filteredForms.length > 0 &&
      filteredForms.every((f) => selectedFormIds.has(f.id));
    if (allSelected) {
      setSelectedFormIds(new Set());
    } else {
      setSelectedFormIds(new Set(filteredForms.map((f) => f.id)));
    }
  };

  const handleBulkToggleAccepting = async (accepting: boolean) => {
    const targets = filteredForms.filter(
      (f) => selectedFormIds.has(f.id) && f.supportsPublishSettings
    );
    if (targets.length === 0) {
      setBannerError(
        'None of the selected forms support API status toggling (or none selected).'
      );
      return;
    }

    setIsBulkProcessing(true);
    setBannerError(null);
    try {
      for (const form of targets) {
        const acc = accounts.find((a) => a.email === form.accountEmail);
        if (!acc || acc.status !== 'active' || !acc.accessToken) continue;
        await setFormAcceptingResponses(acc.accessToken, form.id, accepting);
      }

      const updatedIds = new Set(targets.map((t) => t.id));
      setForms((prev) => {
        const next = prev.map((f) =>
          updatedIds.has(f.id)
            ? {
                ...f,
                acceptingStatus: (accepting
                  ? 'accepting'
                  : 'closed') as FormAcceptingStatus,
              }
            : f
        );
        saveCachedForms(next);
        return next;
      });
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Bulk status update failed.'
      );
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkApplyTag = (tagId: string) => {
    if (!tagId) return;
    updateConfig((prev) => {
      const nextFormTags = { ...prev.formTags };
      for (const id of selectedFormIds) {
        const current = nextFormTags[id] ?? [];
        if (!current.includes(tagId)) {
          nextFormTags[id] = [...current, tagId];
        }
      }
      return { ...prev, formTags: nextFormTags };
    });
  };

  const handleViewResponses = async (form: FormRecord) => {
    const account = accounts.find((a) => a.email === form.accountEmail);
    if (!account || account.status !== 'active' || !account.accessToken) {
      setBannerError(
        `Session expired for ${form.accountEmail}. Reconnect to preview responses.`
      );
      return;
    }

    setDrawerForm(form);
    setDrawerHeaders([]);
    setDrawerRows([]);
    setDrawerError(null);
    setDrawerLoading(true);

    try {
      const { headers, rows } = await fetchFormFullResponses(
        account.accessToken,
        form
      );
      setDrawerHeaders(headers);
      setDrawerRows(rows);
    } catch (err) {
      if (err instanceof TokenExpiredError) {
        markAccountExpired(account.email);
      }
      setDrawerError(
        err instanceof Error ? err.message : 'Failed to load responses.'
      );
    } finally {
      setDrawerLoading(false);
    }
  };

  const handleCreateFromPreset = async (
    accountEmail: string,
    title: string,
    description: string,
    questions: TemplateQuestionSpec[]
  ) => {
    const account = accounts.find((a) => a.email === accountEmail);
    if (!account || account.status !== 'active' || !account.accessToken) {
      setBannerError(
        `Session expired for ${accountEmail}. Reconnect to create a form.`
      );
      return;
    }

    setIsCreatingTemplate(true);
    setBannerError(null);
    try {
      const created = await createFormFromTemplate(
        account,
        title,
        description,
        questions
      );
      setForms((prev) => {
        const next = [created, ...prev];
        saveCachedForms(next);
        return next;
      });
    } catch (err) {
      if (err instanceof TokenExpiredError) {
        markAccountExpired(account.email);
      }
      setBannerError(
        err instanceof Error ? err.message : 'Failed to create form from template.'
      );
    } finally {
      setIsCreatingTemplate(false);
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
      <PageLoader visible={isInitialLoading} />
      <Backdrop />
      <input
        ref={importInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleImportBackup}
        className="hidden"
      />

      {activePage !== 'home' && (
        <Sidebar
          onSelectPage={navigateToPage}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => getNextTheme(prev))}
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
          onOpenTemplates={() => setIsTemplatesOpen(true)}
          onOpenHodModal={() => setIsHodModalOpen(true)}
          onOpenAppsScript={() => setIsAppsScriptOpen(true)}
          onExportBackup={handleExportBackup}
          onTriggerImport={() => importInputRef.current?.click()}
          mobileOpen={mobileSidebarOpen}
          onSetMobileOpen={setMobileSidebarOpen}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        />
      )}

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Sleek Single-Row Top Navbar */}
        <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-[#FAF9F6]/85 px-3 py-2.5 backdrop-blur-md sm:px-6 dark:border-zinc-800/80 dark:bg-zinc-950/85">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 sm:gap-3">
            {/* Mobile/Tablet Sidebar Trigger (hidden on Home landing page) + Brand Logo on Home */}
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              {activePage === 'home' ? (
                <div className="flex items-center gap-2 pr-1">
                  <BrandLogo size="sm" />
                  <span className="hidden text-sm font-bold tracking-tight text-stone-900 sm:inline dark:text-white">
                    Dr. GForm
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(true)}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 shadow-2xs transition hover:bg-stone-100 lg:hidden dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                  aria-label="Open navigation menu"
                >
                  <Menu className="h-4 w-4" />
                </button>
              )}

              <nav
                aria-label="Primary pages"
                className="no-scrollbar inline-flex min-w-0 items-center gap-0.5 overflow-x-auto rounded-xl border border-stone-200/90 bg-stone-100/90 p-1 dark:border-zinc-800 dark:bg-zinc-900/90"
              >
                {(
                  [
                    { id: 'home', label: 'Home' },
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
                      className={`relative rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:px-3 ${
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
            </div>

            {/* Right Status & Primary Sync CTA */}
            <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
              {activePage === 'home' && (
                <button
                  type="button"
                  onClick={() => setTheme((prev) => getNextTheme(prev))}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-600 transition hover:bg-stone-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                  title={`Theme: ${
                    theme === 'light'
                      ? 'Light'
                      : theme === 'dark'
                      ? 'Dark'
                      : 'Dim (Night)'
                  } — click to switch`}
                  aria-label="Cycle theme mode"
                >
                  {theme === 'light' ? (
                    <Sun className="h-4 w-4 text-amber-500" />
                  ) : theme === 'dark' ? (
                    <Moon className="h-4 w-4 text-indigo-300" />
                  ) : (
                    <MoonStar className="h-4 w-4 text-emerald-400" />
                  )}
                </button>
              )}
              <div className="hidden items-center gap-1.5 rounded-full border border-stone-200/90 bg-white/90 px-3 py-1 text-[11px] font-medium text-stone-600 md:inline-flex dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                <LiveDot
                  tone={
                    !isOnline
                      ? 'amber'
                      : accounts.some((a) => a.status === 'active')
                      ? 'emerald'
                      : 'amber'
                  }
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
                className="btn-asym inline-flex shrink-0 items-center gap-1.5 bg-emerald-600 px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-500 disabled:opacity-50 sm:px-4"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${
                    syncProgress.isSyncing ? 'animate-spin' : ''
                  }`}
                />
                <span className="hidden sm:inline">
                  {syncProgress.isSyncing ? 'Syncing...' : 'Sync All'}
                </span>
                <span className="sm:hidden">Sync</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-6 sm:px-6">
          {activePage === 'home' ? (
            <LandingPage
              onGoToDashboard={() => navigateToPage('dashboard')}
              onGoToGuide={() => navigateToPage('guide')}
              onOpenTemplates={() => setIsTemplatesOpen(true)}
            />
          ) : activePage === 'features' ? (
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
                <AnimatedNumber value={stats.totalForms} />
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
                <AnimatedNumber value={stats.totalResponses} />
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
                  <AnimatedNumber value={stats.acceptingCount} />
                </p>
                <span className="font-mono text-xs font-bold text-amber-700 dark:text-amber-400">
                  <AnimatedNumber value={acceptingPct} suffix="%" />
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
                <AnimatedNumber value={stats.linkedAccounts} />
              </p>
            </div>
          </section>

          {/* Dashboard Workspace Filter & Action Bar */}
          <section className="card-chai flex flex-col gap-2.5 rounded-2xl p-3 md:flex-row md:flex-wrap md:items-center">
            <div className="relative w-full md:min-w-[220px] md:flex-1">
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

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'modified' | 'responses' | 'title')
                }
                className="flex-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700 focus:border-emerald-600 focus:outline-none sm:flex-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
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
                onClick={() => handleExportMergedCsv()}
                disabled={isBulkExporting || filteredForms.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800 transition hover:bg-teal-100 disabled:opacity-45 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-300"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                {isBulkExporting ? 'Merging...' : 'Merged CSV'}
              </button>

              <button
                type="button"
                onClick={() => setShowAnalytics((prev) => !prev)}
                title="Toggle visual analytics charts"
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  showAnalytics
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200'
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Analytics
              </button>

              <button
                type="button"
                onClick={() => setIsTemplatesOpen(true)}
                title="Create from Google Form Templates"
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800 transition hover:bg-sky-100 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300"
              >
                <LayoutTemplate className="h-3.5 w-3.5" />
                Templates
              </button>

              <button
                type="button"
                onClick={() =>
                  openPrintableReport(filteredForms, config.formTags, config.tags)
                }
                disabled={filteredForms.length === 0}
                title="Print or Save Executive PDF Report"
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 disabled:opacity-45 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <Printer className="h-3.5 w-3.5" />
                PDF
              </button>

              <div className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-900">
                <Timer
                  className={`h-3.5 w-3.5 ${
                    autoRefreshSec > 0
                      ? 'animate-pulse text-emerald-600 dark:text-emerald-400'
                      : 'text-stone-400'
                  }`}
                />
                <select
                  value={autoRefreshSec}
                  onChange={(e) =>
                    setAutoRefreshSec(Number(e.target.value) as 0 | 30 | 60)
                  }
                  title="Live Auto-Refresh Interval"
                  className="bg-transparent text-xs font-medium text-stone-700 focus:outline-none dark:text-zinc-200"
                >
                  <option value={0}>Auto: Off</option>
                  <option value={30}>Auto: 30s</option>
                  <option value={60}>Auto: 60s</option>
                </select>
              </div>
            </div>
          </section>

          {/* Multi-Select Bulk Actions Bar */}
          {selectedFormIds.size > 0 && (
            <section className="animate-fade-up flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-emerald-300 bg-emerald-50/90 px-4 py-2.5 text-xs dark:border-emerald-500/40 dark:bg-emerald-500/15">
              <div className="flex items-center gap-2.5 font-semibold text-emerald-950 dark:text-emerald-200">
                <span>{selectedFormIds.size} selected</span>
                <button
                  type="button"
                  onClick={handleToggleSelectAll}
                  className="underline hover:no-underline"
                >
                  Toggle All ({filteredForms.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFormIds(new Set())}
                  className="inline-flex items-center gap-0.5 text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-white"
                >
                  <X className="h-3.5 w-3.5" /> Clear
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleBulkToggleAccepting(false)}
                  disabled={isBulkProcessing}
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
                >
                  <Lock className="h-3.5 w-3.5" /> Close Selected
                </button>
                <button
                  type="button"
                  onClick={() => handleBulkToggleAccepting(true)}
                  disabled={isBulkProcessing}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  <LockOpen className="h-3.5 w-3.5" /> Reopen Selected
                </button>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    handleBulkApplyTag(e.target.value);
                    e.target.value = '';
                  }}
                  className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 font-medium text-stone-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  <option value="" disabled>
                    + Apply Tag...
                  </option>
                  {config.tags.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    handleExportMergedCsv(
                      filteredForms.filter((f) => selectedFormIds.has(f.id))
                    )
                  }
                  disabled={isBulkExporting}
                  className="inline-flex items-center gap-1 rounded-lg border border-teal-300 bg-white px-2.5 py-1.5 font-semibold text-teal-800 hover:bg-teal-50 dark:border-teal-500/30 dark:bg-zinc-900 dark:text-teal-300"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" /> Export Selected
                </button>
              </div>
            </section>
          )}

          {/* Analytics Charts Panel */}
          {showAnalytics && (
            <AnalyticsPanel
              forms={filteredForms}
              tags={config.tags}
              formTags={config.formTags}
            />
          )}

          {/* Main Forms View, Skeleton Loader, or Interactive 3-Step Onboarding */}
          {syncProgress.isSyncing && filteredForms.length === 0 ? (
            <FormCardSkeletonGrid count={6} />
          ) : filteredForms.length > 0 ? (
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
                      isSelected={selectedFormIds.has(form.id)}
                      isTogglingStatus={togglingFormId === form.id}
                      isExportingCsv={exportingFormId === form.id}
                      isRefreshingForm={refreshingFormId === form.id}
                      onToggleSelect={handleToggleSelect}
                      onToggleFormTag={handleToggleFormTag}
                      onToggleAccepting={handleToggleAccepting}
                      onExportCsv={handleExportSingleCsv}
                      onRefreshForm={handleRefreshSingleForm}
                      onAnalyzeAi={handleAnalyzeAi}
                      onOpenQr={setQrForm}
                      onViewResponses={handleViewResponses}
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
                selectedFormIds={selectedFormIds}
                togglingFormId={togglingFormId}
                exportingFormId={exportingFormId}
                refreshingFormId={refreshingFormId}
                onToggleSelect={handleToggleSelect}
                onToggleSelectAll={handleToggleSelectAll}
                onToggleAccepting={handleToggleAccepting}
                onExportCsv={handleExportSingleCsv}
                onRefreshForm={handleRefreshSingleForm}
                onAnalyzeAi={handleAnalyzeAi}
                onOpenQr={setQrForm}
                onViewResponses={handleViewResponses}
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

      <QrCodeModal form={qrForm} onClose={() => setQrForm(null)} />

      <ResponseDrawer
        form={drawerForm}
        headers={drawerHeaders}
        rows={drawerRows}
        isLoading={drawerLoading}
        error={drawerError}
        onExportCsv={handleExportSingleCsv}
        onClose={() => setDrawerForm(null)}
      />

      <TemplateGalleryModal
        isOpen={isTemplatesOpen}
        accounts={accounts}
        customTemplates={config.customTemplates ?? []}
        isCreating={isCreatingTemplate}
        onCreateFromPreset={handleCreateFromPreset}
        onAddCustomTemplate={(tpl) =>
          updateConfig((prev) => ({
            ...prev,
            customTemplates: [tpl, ...(prev.customTemplates ?? [])],
          }))
        }
        onDeleteCustomTemplate={(id) =>
          updateConfig((prev) => ({
            ...prev,
            customTemplates: (prev.customTemplates ?? []).filter(
              (t) => t.id !== id
            ),
          }))
        }
        onClose={() => setIsTemplatesOpen(false)}
      />
    </div>
  );
}

export default App;
