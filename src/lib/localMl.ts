import type {
  AiFormDigest,
  LocalModelProgress,
} from '../types/ai';
import type { FormRecord, TagDefinition } from '../types/gform';
import type { SanitizedDataset } from './piiSanitizer';

export const LOCAL_MODEL_ID = 'Xenova/all-MiniLM-L6-v2';
export const LOCAL_MODEL_SIZE_INFO = {
  downloadSizeLabel: '~23 MB',
  ramUsageLabel: '~90 MB RAM',
  precisionLabel: 'Quantized ONNX (q8)',
};

type FeatureExtractor = (
  text: string | string[],
  options?: { pooling?: string; normalize?: boolean }
) => Promise<{ data: Float32Array; dims: number[] }>;

let cachedExtractor: FeatureExtractor | null = null;

export function isLocalModelLoaded(): boolean {
  return cachedExtractor !== null;
}

export async function loadLocalModel(
  onProgress?: (p: LocalModelProgress) => void
): Promise<void> {
  if (cachedExtractor) return;

  const { pipeline, env } = await import('@huggingface/transformers');
  env.allowLocalModels = false;
  env.useBrowserCache = true;

  const extractor = await pipeline('feature-extraction', LOCAL_MODEL_ID, {
    dtype: 'q8',
    progress_callback: (info: {
      status?: string;
      file?: string;
      progress?: number;
      loaded?: number;
      total?: number;
    }) => {
      onProgress?.({
        status: info.status || 'loading',
        file: info.file,
        progress:
          typeof info.progress === 'number'
            ? Math.round(info.progress)
            : undefined,
        loadedMb:
          typeof info.loaded === 'number'
            ? Number((info.loaded / (1024 * 1024)).toFixed(1))
            : undefined,
        totalMb:
          typeof info.total === 'number'
            ? Number((info.total / (1024 * 1024)).toFixed(1))
            : undefined,
      });
    },
  });

  cachedExtractor = extractor as unknown as FeatureExtractor;
}

function cosineSimilarity(a: Float32Array, b: Float32Array): number {
  let dot = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
  }
  return dot;
}

async function embedText(text: string): Promise<Float32Array> {
  if (!cachedExtractor) {
    throw new Error('Local model is not loaded yet.');
  }
  const output = await cachedExtractor(text, {
    pooling: 'mean',
    normalize: true,
  });
  return output.data;
}

export async function classifyFormsLocally(
  forms: FormRecord[],
  tags: TagDefinition[]
): Promise<Record<string, string[]>> {
  if (!cachedExtractor) {
    await loadLocalModel();
  }

  const tagEmbeddings = await Promise.all(
    tags.map(async (tag) => ({
      tag,
      vec: await embedText(`${tag.category} ${tag.label}`),
    }))
  );

  const suggestions: Record<string, string[]> = {};

  for (const form of forms) {
    const formVec = await embedText(
      `${form.title} ${form.description ?? ''}`.trim()
    );
    const matched = tagEmbeddings
      .map(({ tag, vec }) => ({
        tagId: tag.id,
        score: cosineSimilarity(formVec, vec),
      }))
      .filter((item) => item.score >= 0.28)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2)
      .map((item) => item.tagId);

    if (matched.length > 0) {
      suggestions[form.id] = matched;
    }
  }

  return suggestions;
}

export async function summarizeResponsesLocally(
  formTitle: string,
  dataset: SanitizedDataset
): Promise<AiFormDigest> {
  if (!cachedExtractor) {
    await loadLocalModel();
  }

  const snippets: string[] = [];
  for (const row of dataset.sanitizedRows) {
    const joined = Object.values(row)
      .filter((v) => v.trim().length > 3)
      .join(' | ');
    if (joined) snippets.push(joined);
  }

  if (snippets.length === 0) {
    return {
      summaryBullets: [
        `Analyzed ${dataset.sanitizedRows.length} responses for "${formTitle}".`,
        'No detailed open-ended text answers were found to cluster.',
      ],
      positiveThemes: [],
      issuesToAddress: [],
      recommendedActions: [
        'Export the full CSV if you need to inspect numeric or multiple-choice fields.',
      ],
      analyzedResponses: dataset.sanitizedRows.length,
      redactedColumns: dataset.redactedColumns,
      inlineRedactionsCount: dataset.inlineRedactionsCount,
      providerLabel: `Local Browser Model (${LOCAL_MODEL_ID}, ${LOCAL_MODEL_SIZE_INFO.downloadSizeLabel})`,
    };
  }

  const [posAnchor, negAnchor] = await Promise.all([
    embedText('good great helpful clear excellent satisfied easy appreciated'),
    embedText('bad issue problem difficult slow confusing error complaint delay'),
  ]);

  const scored: Array<{ text: string; pos: number; neg: number }> = [];
  for (const text of snippets.slice(0, 40)) {
    const vec = await embedText(text.slice(0, 250));
    scored.push({
      text,
      pos: cosineSimilarity(vec, posAnchor),
      neg: cosineSimilarity(vec, negAnchor),
    });
  }

  const topPositive = [...scored]
    .sort((a, b) => b.pos - a.pos)
    .slice(0, 3)
    .map((s) => s.text.slice(0, 140));

  const topIssues = [...scored]
    .sort((a, b) => b.neg - a.neg)
    .slice(0, 3)
    .map((s) => s.text.slice(0, 140));

  return {
    summaryBullets: [
      `Locally analyzed ${dataset.sanitizedRows.length} sanitized responses for "${formTitle}" (100% offline, zero data sent to cloud).`,
      `Extracted ${dataset.allowedHeaders.length} non-PII question columns; redacted ${dataset.redactedColumns.length} sensitive columns.`,
    ],
    positiveThemes: topPositive,
    issuesToAddress: topIssues,
    recommendedActions: [
      'Review the highlighted feedback snippets above.',
      'For deep narrative synthesis, switch to Cloud AI (Gemini / OpenAI) in AI Setup.',
    ],
    analyzedResponses: dataset.sanitizedRows.length,
    redactedColumns: dataset.redactedColumns,
    inlineRedactionsCount: dataset.inlineRedactionsCount,
    providerLabel: `Local Browser Model (${LOCAL_MODEL_SIZE_INFO.downloadSizeLabel})`,
  };
}
