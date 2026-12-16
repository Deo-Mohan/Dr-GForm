export type AiProviderType = 'none' | 'local' | 'gemini' | 'openai' | 'custom';

export interface AiConfig {
  provider: AiProviderType;
  apiKey: string; // Stored strictly in sessionStorage for security
  modelName: string;
  customBaseUrl: string;
  localModelDownloaded: boolean;
}

export interface AiFormDigest {
  summaryBullets: string[];
  positiveThemes: string[];
  issuesToAddress: string[];
  recommendedActions: string[];
  analyzedResponses: number;
  redactedColumns: string[];
  inlineRedactionsCount: number;
  providerLabel: string;
}

export interface LocalModelProgress {
  status: string;
  file?: string;
  progress?: number; // 0 - 100
  loadedMb?: number;
  totalMb?: number;
}
