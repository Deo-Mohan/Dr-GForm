export type AppPage =
  | 'home'
  | 'dashboard'
  | 'features'
  | 'guide'
  | 'developers'
  | 'privacy';

export type AccountTokenStatus = 'active' | 'expired' | 'error';

export interface LinkedAccount {
  email: string;
  name: string;
  picture?: string;
  accessToken: string;
  expiresAt: number; // Unix timestamp in ms
  status: AccountTokenStatus;
  lastSyncedAt?: number;
  formCount?: number;
}

export type FormAcceptingStatus = 'accepting' | 'closed' | 'legacy' | 'unknown';

export interface FormRecord {
  id: string; // Google Form ID
  accountEmail: string;
  title: string;
  description?: string;
  responderUri: string;
  editorUrl: string;
  linkedSheetId?: string;
  linkedSheetUrl?: string;
  responseCount: number;
  acceptingStatus: FormAcceptingStatus;
  supportsPublishSettings: boolean;
  modifiedTime: string;
  createdTime?: string;
  lastSyncedAt: number;
  questionCount?: number;
}

export type TagCategory = 'subject' | 'batch' | 'semester' | 'custom';

export interface TagDefinition {
  id: string;
  label: string;
  category: TagCategory;
  color: string; // Tailwind color token key
}

export interface CustomTemplateLink {
  id: string;
  title: string;
  description: string;
  url: string;
  category: string;
}

export interface AppConfig {
  googleClientId: string;
  formTags: Record<string, string[]>; // formId -> tagIds[]
  tags: TagDefinition[];
  hodSummarySheetId?: string;
  customTemplates?: CustomTemplateLink[];
}

export interface SyncProgress {
  isSyncing: boolean;
  currentAccount?: string;
  completedForms: number;
  totalForms: number;
  error?: string;
}
