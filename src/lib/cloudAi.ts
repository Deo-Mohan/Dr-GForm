import type { AiConfig, AiFormDigest } from '../types/ai';
import type { FormRecord, TagDefinition } from '../types/gform';
import type { SanitizedDataset } from './piiSanitizer';

function extractJsonObject(text: string): Record<string, unknown> {
  const cleaned = text
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) {
    throw new Error('AI response did not contain valid JSON.');
  }
  return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
}

async function callCloudLlm(
  config: AiConfig,
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  const key = config.apiKey.trim();
  if (!key && config.provider !== 'custom') {
    throw new Error('Please enter your AI API key in AI Setup.');
  }

  if (config.provider === 'gemini') {
    const model = config.modelName.trim() || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Gemini API error (${res.status}): ${errText || res.statusText}`);
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Gemini returned an empty response.');
    return text;
  }

  // OpenAI or Custom OpenAI-compatible (Groq, OpenRouter, Ollama, etc.)
  const baseUrl =
    config.provider === 'openai'
      ? 'https://api.openai.com/v1'
      : config.customBaseUrl.trim().replace(/\/+$/, '');
  if (!baseUrl) {
    throw new Error('Please enter a valid API Base URL.');
  }

  const model =
    config.modelName.trim() ||
    (config.provider === 'openai' ? 'gpt-4o-mini' : 'llama-3.1-8b-instant');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (key) {
    headers.Authorization = `Bearer ${key}`;
  }

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`AI API error (${res.status}): ${errText || res.statusText}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error('AI provider returned an empty response.');
  return text;
}

export async function testCloudAiConnection(config: AiConfig): Promise<string> {
  const reply = await callCloudLlm(
    config,
    'Respond ONLY with JSON: {"ok": true, "message": "Connected"}',
    'Ping'
  );
  const parsed = extractJsonObject(reply);
  return typeof parsed.message === 'string'
    ? parsed.message
    : 'Connection verified!';
}

export async function summarizeResponsesWithCloudAi(
  config: AiConfig,
  formTitle: string,
  dataset: SanitizedDataset
): Promise<AiFormDigest> {
  const systemPrompt = `You are an academic & administrative assistant for Dr. GForm.
Analyze anonymized Google Form responses and return ONLY valid JSON with these exact string[] keys:
{
  "summaryBullets": ["..."],
  "positiveThemes": ["..."],
  "issuesToAddress": ["..."],
  "recommendedActions": ["..."]
}
Keep each bullet concise, actionable, and suitable for a school/college coordinator or HOD.`;

  const userPrompt = `Form Title: "${formTitle}"
Total Analyzed Responses: ${dataset.sanitizedRows.length}
Questions: ${JSON.stringify(dataset.allowedHeaders)}
Sanitized Responses: ${JSON.stringify(dataset.sanitizedRows.slice(0, 80))}`;

  const raw = await callCloudLlm(config, systemPrompt, userPrompt);
  const parsed = extractJsonObject(raw);

  const asList = (val: unknown): string[] =>
    Array.isArray(val) ? val.map(String).filter(Boolean).slice(0, 5) : [];

  const providerLabel =
    config.provider === 'gemini'
      ? `Google Gemini (${config.modelName || 'gemini-2.5-flash'})`
      : config.provider === 'openai'
      ? `OpenAI (${config.modelName || 'gpt-4o-mini'})`
      : `Custom AI (${config.modelName || 'OpenAI-compatible'})`;

  return {
    summaryBullets: asList(parsed.summaryBullets),
    positiveThemes: asList(parsed.positiveThemes),
    issuesToAddress: asList(parsed.issuesToAddress),
    recommendedActions: asList(parsed.recommendedActions),
    analyzedResponses: dataset.sanitizedRows.length,
    redactedColumns: dataset.redactedColumns,
    inlineRedactionsCount: dataset.inlineRedactionsCount,
    providerLabel,
  };
}

export async function autoTagFormsWithCloudAi(
  config: AiConfig,
  forms: FormRecord[],
  tags: TagDefinition[]
): Promise<Record<string, string[]>> {
  const systemPrompt = `You classify Google Forms into the provided tags.
Return ONLY valid JSON mapping formId -> array of matching tagIds (max 2 tags per form).
Format: { "assignments": { "<formId>": ["<tagId>"] } }`;

  const compactForms = forms.slice(0, 50).map((f) => ({
    id: f.id,
    title: f.title,
    account: f.accountEmail,
  }));
  const compactTags = tags.map((t) => ({
    id: t.id,
    label: t.label,
    category: t.category,
  }));

  const raw = await callCloudLlm(
    config,
    systemPrompt,
    `Tags: ${JSON.stringify(compactTags)}\nForms: ${JSON.stringify(compactForms)}`
  );
  const parsed = extractJsonObject(raw);
  const assignments =
    (parsed.assignments as Record<string, unknown> | undefined) ?? {};

  const validTagIds = new Set(tags.map((t) => t.id));
  const result: Record<string, string[]> = {};
  for (const [formId, ids] of Object.entries(assignments)) {
    if (Array.isArray(ids)) {
      const clean = ids
        .map(String)
        .filter((id) => validTagIds.has(id))
        .slice(0, 2);
      if (clean.length > 0) result[formId] = clean;
    }
  }
  return result;
}
