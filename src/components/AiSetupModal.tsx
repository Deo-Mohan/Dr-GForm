import { useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Cpu,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  HardDrive,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { testCloudAiConnection } from '../lib/cloudAi';
import {
  isLocalModelLoaded,
  loadLocalModel,
  LOCAL_MODEL_ID,
  LOCAL_MODEL_SIZE_INFO,
} from '../lib/localMl';
import type { AiConfig, AiProviderType, LocalModelProgress } from '../types/ai';

interface AiSetupModalProps {
  isOpen: boolean;
  aiConfig: AiConfig;
  onSave: (config: AiConfig) => void;
  onClose: () => void;
}

export function AiSetupModal({
  isOpen,
  aiConfig,
  onSave,
  onClose,
}: AiSetupModalProps) {
  const [tab, setTab] = useState<'cloud' | 'local'>(
    aiConfig.provider === 'local' ? 'local' : 'cloud'
  );
  const [provider, setProvider] = useState<AiProviderType>(
    aiConfig.provider === 'none' || aiConfig.provider === 'local'
      ? 'gemini'
      : aiConfig.provider
  );
  const [apiKey, setApiKey] = useState(aiConfig.apiKey);
  const [modelName, setModelName] = useState(aiConfig.modelName);
  const [customBaseUrl, setCustomBaseUrl] = useState(aiConfig.customBaseUrl);
  const [showKey, setShowKey] = useState(false);

  const [testStatus, setTestStatus] = useState<string | null>(null);
  const [testError, setTestError] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] =
    useState<LocalModelProgress | null>(null);
  const [localLoaded, setLocalLoaded] = useState(() => isLocalModelLoaded());

  if (!isOpen) return null;

  const handleSelectCloudProvider = (next: 'gemini' | 'openai' | 'custom') => {
    setProvider(next);
    setTestStatus(null);
    setTestError(null);
    if (next === 'gemini') setModelName('gemini-2.5-flash');
    if (next === 'openai') setModelName('gpt-4o-mini');
    if (next === 'custom') setModelName('llama-3.1-8b-instant');
  };

  const handleTestCloud = async () => {
    setIsTesting(true);
    setTestStatus(null);
    setTestError(null);
    try {
      const msg = await testCloudAiConnection({
        provider,
        apiKey,
        modelName,
        customBaseUrl,
        localModelDownloaded: aiConfig.localModelDownloaded,
      });
      setTestStatus(msg);
    } catch (err) {
      setTestError(
        err instanceof Error ? err.message : 'Unable to connect to AI provider.'
      );
    } finally {
      setIsTesting(false);
    }
  };

  const handleSaveCloud = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...aiConfig,
      provider,
      apiKey: apiKey.trim(),
      modelName: modelName.trim(),
      customBaseUrl: customBaseUrl.trim(),
    });
    onClose();
  };

  const handleDownloadLocal = async () => {
    setIsDownloading(true);
    setTestError(null);
    try {
      await loadLocalModel((p) => setDownloadProgress(p));
      setLocalLoaded(true);
      onSave({
        ...aiConfig,
        provider: 'local',
        localModelDownloaded: true,
      });
    } catch (err) {
      setTestError(
        err instanceof Error
          ? err.message
          : 'Failed to download local browser model.'
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-sm dark:bg-black/75">
      <div className="animate-modal-pop max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-stone-900 dark:text-white">
                AI Assistant Setup (Optional)
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400">
                Choose Cloud AI for deep summaries or a tiny offline browser model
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

        <div className="space-y-5 p-6 text-xs">
          {/* Privacy Shield Banner */}
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div className="leading-relaxed">
              <strong>Privacy &amp; Security Built-In:</strong> Student names,
              emails, phone numbers, and roll numbers are{' '}
              <strong>automatically stripped</strong> before any Cloud AI call.
              API keys stay in <code className="font-mono">sessionStorage</code>{' '}
              only and vanish when you close this browser tab.
            </div>
          </div>

          {/* Recommended Offline Fallback Tip */}
          {!localLoaded && (
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-2.5 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              <div className="leading-relaxed">
                <strong>Pro Tip (Recommended):</strong> Download the{' '}
                <strong>{LOCAL_MODEL_SIZE_INFO.downloadSizeLabel}</strong>{' '}
                offline model once so Dr. GForm automatically keeps working if
                Cloud AI isn&apos;t set up or hits rate limits.
              </div>
              <button
                type="button"
                onClick={() => setTab('local')}
                className="shrink-0 rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-amber-500"
              >
                Download ({LOCAL_MODEL_SIZE_INFO.downloadSizeLabel})
              </button>
            </div>
          )}

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setTab('cloud')}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 font-semibold transition ${
                tab === 'cloud'
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-200'
                  : 'border-stone-200 bg-stone-50 text-stone-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
              }`}
            >
              <Cloud className="h-4 w-4" />
              Cloud AI (Gemini / ChatGPT / Other)
            </button>
            <button
              type="button"
              onClick={() => setTab('local')}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 font-semibold transition ${
                tab === 'local'
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-200'
                  : 'border-stone-200 bg-stone-50 text-stone-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
              }`}
            >
              <Cpu className="h-4 w-4" />
              Local Offline Model ({LOCAL_MODEL_SIZE_INFO.downloadSizeLabel})
            </button>
          </div>

          {tab === 'cloud' ? (
            <form onSubmit={handleSaveCloud} className="space-y-4">
              {/* Provider Picker */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    id: 'gemini' as const,
                    title: 'Google Gemini',
                    sub: 'Free tier available',
                  },
                  {
                    id: 'openai' as const,
                    title: 'OpenAI (ChatGPT)',
                    sub: 'gpt-4o-mini',
                  },
                  {
                    id: 'custom' as const,
                    title: 'Other / Custom',
                    sub: 'Groq, OpenRouter, Ollama',
                  },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectCloudProvider(item.id)}
                    className={`rounded-xl border p-3 text-left transition ${
                      provider === item.id
                        ? 'border-emerald-600 bg-emerald-50/80 text-stone-900 dark:border-emerald-500 dark:bg-emerald-500/15 dark:text-white'
                        : 'border-stone-200 bg-stone-50 text-stone-600 hover:border-stone-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                    }`}
                  >
                    <div className="font-semibold">{item.title}</div>
                    <div className="mt-0.5 text-[11px] opacity-75">
                      {item.sub}
                    </div>
                  </button>
                ))}
              </div>

              {/* Easy-Language Setup Guide */}
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-stone-600 dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-400">
                {provider === 'gemini' && (
                  <ol className="list-decimal space-y-1 pl-4">
                    <li>
                      Open{' '}
                      <a
                        href="https://aistudio.google.com/apikey"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                      >
                        Google AI Studio <ExternalLink className="h-3 w-3" />
                      </a>{' '}
                      and sign in with any Gmail account.
                    </li>
                    <li>
                      Click <strong>Create API Key</strong> (free tier gives
                      plenty of daily summaries for schools).
                    </li>
                    <li>Paste the key below and click <strong>Test</strong>.</li>
                  </ol>
                )}
                {provider === 'openai' && (
                  <ol className="list-decimal space-y-1 pl-4">
                    <li>
                      Open{' '}
                      <a
                        href="https://platform.openai.com/api-keys"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                      >
                        OpenAI API Keys <ExternalLink className="h-3 w-3" />
                      </a>
                      .
                    </li>
                    <li>
                      Click <strong>Create new secret key</strong> and paste it
                      below.
                    </li>
                    <li>
                      Recommended fast model: <code className="font-mono">gpt-4o-mini</code>.
                    </li>
                  </ol>
                )}
                {provider === 'custom' && (
                  <ol className="list-decimal space-y-1 pl-4">
                    <li>
                      Works with any OpenAI-compatible API: <strong>Groq</strong>{' '}
                      (<code className="font-mono">https://api.groq.com/openai/v1</code>),{' '}
                      <strong>OpenRouter</strong>, or local{' '}
                      <strong>Ollama</strong> (<code className="font-mono">http://localhost:11434/v1</code>).
                    </li>
                    <li>Enter the Base URL, Model Name, and API Key (if required).</li>
                  </ol>
                )}
              </div>

              {provider === 'custom' && (
                <div>
                  <label className="mb-1 block font-medium text-stone-800 dark:text-zinc-200">
                    API Base URL
                  </label>
                  <input
                    type="url"
                    value={customBaseUrl}
                    onChange={(e) => setCustomBaseUrl(e.target.value)}
                    placeholder="https://api.groq.com/openai/v1"
                    className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 font-mono text-xs text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                    required
                  />
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-medium text-stone-800 dark:text-zinc-200">
                    API Key {provider === 'custom' && '(optional for Ollama)'}
                  </label>
                  <div className="relative">
                    <input
                      type={showKey ? 'text' : 'password'}
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="Paste your API key..."
                      className="w-full rounded-xl border border-stone-300 bg-stone-50 py-2 pl-3 pr-9 text-xs text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                      required={provider !== 'custom'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowKey((s) => !s)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-zinc-200"
                    >
                      {showKey ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-medium text-stone-800 dark:text-zinc-200">
                    Model Name
                  </label>
                  <input
                    type="text"
                    value={modelName}
                    onChange={(e) => setModelName(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 font-mono text-xs text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
              </div>

              {testStatus && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{testStatus}</span>
                </div>
              )}

              {testError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                  {testError}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={handleTestCloud}
                  disabled={isTesting}
                  className="rounded-xl border border-stone-300 px-3.5 py-2 font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  {isTesting ? 'Testing...' : 'Test Connection'}
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-stone-300 px-4 py-2 font-medium text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-500"
                  >
                    Save &amp; Enable
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              {/* Transparent Model Size & Specs Card */}
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/70">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-stone-900 dark:text-white">
                      {LOCAL_MODEL_ID}
                    </div>
                    <div className="mt-0.5 text-[11px] text-stone-500 dark:text-zinc-400">
                      Runs 100% inside your browser — zero API key, zero cloud cost
                    </div>
                  </div>
                  <span className="rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                    {LOCAL_MODEL_SIZE_INFO.downloadSizeLabel}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
                  <div className="rounded-lg border border-stone-200 bg-white p-2 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="text-stone-400 dark:text-zinc-500">
                      Download Size
                    </div>
                    <div className="mt-0.5 font-semibold text-stone-800 dark:text-zinc-200">
                      {LOCAL_MODEL_SIZE_INFO.downloadSizeLabel}
                    </div>
                  </div>
                  <div className="rounded-lg border border-stone-200 bg-white p-2 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="text-stone-400 dark:text-zinc-500">
                      Memory Usage
                    </div>
                    <div className="mt-0.5 font-semibold text-stone-800 dark:text-zinc-200">
                      {LOCAL_MODEL_SIZE_INFO.ramUsageLabel}
                    </div>
                  </div>
                  <div className="rounded-lg border border-stone-200 bg-white p-2 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="text-stone-400 dark:text-zinc-500">
                      Format
                    </div>
                    <div className="mt-0.5 font-semibold text-stone-800 dark:text-zinc-200">
                      {LOCAL_MODEL_SIZE_INFO.precisionLabel}
                    </div>
                  </div>
                </div>
              </div>

              {isDownloading && downloadProgress && (
                <div className="space-y-1.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                  <div className="flex items-center justify-between text-[11px] font-medium text-emerald-900 dark:text-emerald-200">
                    <span className="truncate">
                      Downloading {downloadProgress.file || 'model weights'}...
                    </span>
                    <span>
                      {downloadProgress.loadedMb && downloadProgress.totalMb
                        ? `${downloadProgress.loadedMb} / ${downloadProgress.totalMb} MB`
                        : `${downloadProgress.progress ?? 0}%`}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-emerald-200 dark:bg-zinc-800">
                    <div
                      className="h-full bg-emerald-600 transition-all"
                      style={{ width: `${downloadProgress.progress ?? 10}%` }}
                    />
                  </div>
                </div>
              )}

              {localLoaded && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                  <HardDrive className="h-4 w-4" />
                  <span>
                    Local model is downloaded, cached in your browser, and active!
                  </span>
                </div>
              )}

              {testError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                  {testError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-stone-300 px-4 py-2 font-medium text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleDownloadLocal}
                  disabled={isDownloading}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  {isDownloading
                    ? 'Downloading...'
                    : localLoaded
                    ? 'Use Local Model'
                    : `Download Model (${LOCAL_MODEL_SIZE_INFO.downloadSizeLabel})`}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
