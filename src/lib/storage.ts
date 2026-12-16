import { encodeZeroWidthWatermark } from './provenance';
import type { AiConfig } from '../types/ai';
import type {
  AppConfig,
  CustomTemplateLink,
  FormRecord,
  LinkedAccount,
  TagDefinition,
} from '../types/gform';

const DEFAULT_CUSTOM_TEMPLATES: CustomTemplateLink[] = [
  {
    id: 'tpl-author-featured',
    title: 'Volleyball Tournament Registration (Event Template)',
    description:
      '7-section event registration template created by Krishna Mohan Kumar. Click to make an editable copy in your Google Drive.',
    url: 'https://docs.google.com/forms/d/1T-SKGI0sylEhYAhjwXDCY2gDQH1Yy_kDj9SmRiwqBAA/copy',
    category: 'Featured',
  },
];

const CONFIG_KEY = 'dr_gform_config_v1';
const FORMS_CACHE_KEY = 'dr_gform_forms_cache_v1';
const ACCOUNTS_META_KEY = 'dr_gform_accounts_meta_v1';
const TOKENS_SESSION_KEY = 'dr_gform_session_tokens_v1';
const AI_PREFS_KEY = 'dr_gform_ai_prefs_v1';
const AI_KEY_SESSION_KEY = 'dr_gform_ai_key_session_v1';

const DEFAULT_TAGS: TagDefinition[] = [
  { id: 'tag-exam', label: 'Exam', category: 'custom', color: 'rose' },
  { id: 'tag-attendance', label: 'Attendance', category: 'custom', color: 'emerald' },
  { id: 'tag-feedback', label: 'Feedback', category: 'custom', color: 'amber' },
  { id: 'tag-registration', label: 'Registration', category: 'custom', color: 'sky' },
];

export function getDefaultClientId(): string {
  return (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() || '';
}

export function loadConfig(): AppConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) {
      return {
        googleClientId: getDefaultClientId(),
        formTags: {},
        tags: DEFAULT_TAGS,
        customTemplates: DEFAULT_CUSTOM_TEMPLATES,
      };
    }
    const parsed = JSON.parse(raw) as Partial<AppConfig>;
    return {
      googleClientId: parsed.googleClientId ?? getDefaultClientId(),
      formTags: parsed.formTags ?? {},
      tags: parsed.tags && parsed.tags.length > 0 ? parsed.tags : DEFAULT_TAGS,
      hodSummarySheetId: parsed.hodSummarySheetId,
      customTemplates:
        parsed.customTemplates && parsed.customTemplates.length > 0
          ? parsed.customTemplates
          : DEFAULT_CUSTOM_TEMPLATES,
    };
  } catch {
    return {
      googleClientId: getDefaultClientId(),
      formTags: {},
      tags: DEFAULT_TAGS,
      customTemplates: DEFAULT_CUSTOM_TEMPLATES,
    };
  }
}

export function saveConfig(config: AppConfig): void {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

export function loadCachedForms(): FormRecord[] {
  try {
    const raw = localStorage.getItem(FORMS_CACHE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as FormRecord[];
  } catch {
    return [];
  }
}

export function saveCachedForms(forms: FormRecord[]): void {
  localStorage.setItem(FORMS_CACHE_KEY, JSON.stringify(forms));
}

interface StoredAccountMeta {
  email: string;
  name: string;
  picture?: string;
  lastSyncedAt?: number;
  formCount?: number;
}

interface SessionTokenEntry {
  accessToken: string;
  expiresAt: number;
}

export function loadAccounts(): LinkedAccount[] {
  try {
    const metaRaw = localStorage.getItem(ACCOUNTS_META_KEY);
    const metas: StoredAccountMeta[] = metaRaw ? JSON.parse(metaRaw) : [];

    const tokenRaw = sessionStorage.getItem(TOKENS_SESSION_KEY);
    const tokens: Record<string, SessionTokenEntry> = tokenRaw
      ? JSON.parse(tokenRaw)
      : {};

    const now = Date.now();
    return metas.map((meta) => {
      const tok = tokens[meta.email];
      const isValid = Boolean(tok && tok.accessToken && tok.expiresAt > now + 15_000);
      return {
        email: meta.email,
        name: meta.name,
        picture: meta.picture,
        lastSyncedAt: meta.lastSyncedAt,
        formCount: meta.formCount,
        accessToken: isValid ? tok.accessToken : '',
        expiresAt: tok?.expiresAt ?? 0,
        status: isValid ? 'active' : 'expired',
      };
    });
  } catch {
    return [];
  }
}

export function saveAccounts(accounts: LinkedAccount[]): void {
  const metas: StoredAccountMeta[] = accounts.map((acc) => ({
    email: acc.email,
    name: acc.name,
    picture: acc.picture,
    lastSyncedAt: acc.lastSyncedAt,
    formCount: acc.formCount,
  }));
  localStorage.setItem(ACCOUNTS_META_KEY, JSON.stringify(metas));

  const tokens: Record<string, SessionTokenEntry> = {};
  for (const acc of accounts) {
    if (acc.accessToken && acc.expiresAt > 0) {
      tokens[acc.email] = {
        accessToken: acc.accessToken,
        expiresAt: acc.expiresAt,
      };
    }
  }
  sessionStorage.setItem(TOKENS_SESSION_KEY, JSON.stringify(tokens));
}

export function exportConfigBackup(config: AppConfig): string {
  const watermark = encodeZeroWidthWatermark('dr-gform-backup-v1');
  const payload = {
    app: `Dr. GForm${watermark}`,
    exportedAt: new Date().toISOString(),
    tags: config.tags,
    formTags: config.formTags,
  };
  return JSON.stringify(payload, null, 2);
}

export function importConfigBackup(
  rawJson: string,
  currentConfig: AppConfig
): AppConfig {
  const parsed = JSON.parse(rawJson) as {
    tags?: TagDefinition[];
    formTags?: Record<string, string[]>;
  };

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid backup file format.');
  }

  const validTags = Array.isArray(parsed.tags)
    ? parsed.tags.filter(
        (t) =>
          t &&
          typeof t.id === 'string' &&
          typeof t.label === 'string' &&
          typeof t.color === 'string'
      )
    : currentConfig.tags;

  const validFormTags =
    parsed.formTags && typeof parsed.formTags === 'object'
      ? parsed.formTags
      : currentConfig.formTags;

  return {
    ...currentConfig,
    tags: validTags.length > 0 ? validTags : currentConfig.tags,
    formTags: validFormTags,
  };
}

export function loadAiConfig(): AiConfig {
  try {
    const raw = localStorage.getItem(AI_PREFS_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<AiConfig>) : {};
    const sessionKey = sessionStorage.getItem(AI_KEY_SESSION_KEY) ?? '';

    return {
      provider: parsed.provider ?? 'none',
      apiKey: sessionKey,
      modelName: parsed.modelName ?? 'gemini-2.5-flash',
      customBaseUrl: parsed.customBaseUrl ?? 'https://api.groq.com/openai/v1',
      localModelDownloaded: Boolean(parsed.localModelDownloaded),
    };
  } catch {
    return {
      provider: 'none',
      apiKey: '',
      modelName: 'gemini-2.5-flash',
      customBaseUrl: 'https://api.groq.com/openai/v1',
      localModelDownloaded: false,
    };
  }
}

export function saveAiConfig(aiConfig: AiConfig): void {
  const safePrefs = {
    provider: aiConfig.provider,
    modelName: aiConfig.modelName,
    customBaseUrl: aiConfig.customBaseUrl,
    localModelDownloaded: aiConfig.localModelDownloaded,
  };
  localStorage.setItem(AI_PREFS_KEY, JSON.stringify(safePrefs));

  if (aiConfig.apiKey.trim()) {
    sessionStorage.setItem(AI_KEY_SESSION_KEY, aiConfig.apiKey.trim());
  } else {
    sessionStorage.removeItem(AI_KEY_SESSION_KEY);
  }
}
