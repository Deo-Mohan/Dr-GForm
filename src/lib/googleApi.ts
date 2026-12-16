import {
  fetchWithRetry,
  googleApiPacer,
  RateLimitError,
  TokenExpiredError,
} from './httpClient';
import type {
  FormAcceptingStatus,
  FormRecord,
  LinkedAccount,
} from '../types/gform';

export { RateLimitError, TokenExpiredError };

interface DriveFileItem {
  id: string;
  name: string;
  modifiedTime: string;
  createdTime?: string;
}

interface DriveListResponse {
  files?: DriveFileItem[];
  nextPageToken?: string;
}

interface GoogleFormApiResponse {
  formId: string;
  info?: {
    title?: string;
    description?: string;
    documentTitle?: string;
  };
  responderUri?: string;
  linkedSheetId?: string;
  publishSettings?: {
    publishState?: {
      isPublished?: boolean;
      isAcceptingResponses?: boolean;
    };
  };
  items?: unknown[];
}

interface FormsResponsesListResponse {
  responses?: Array<{ responseId: string }>;
  nextPageToken?: string;
}

export interface FullFormResponseRow {
  formId: string;
  formTitle: string;
  accountEmail: string;
  responseId: string;
  submittedAt: string;
  respondentEmail: string;
  answers: Record<string, string>;
}

interface GoogleFormItem {
  title?: string;
  questionItem?: {
    question?: {
      questionId?: string;
    };
  };
  questionGroupItem?: {
    questions?: Array<{
      questionId?: string;
    }>;
  };
}

interface GoogleFormFullApiResponse extends GoogleFormApiResponse {
  items?: GoogleFormItem[];
}

interface GoogleFormAnswer {
  questionId?: string;
  textAnswers?: {
    answers?: Array<{ value?: string }>;
  };
  fileUploadAnswers?: {
    answers?: Array<{ fileName?: string; fileId?: string }>;
  };
}

interface GoogleFormFullResponsesList {
  responses?: Array<{
    responseId: string;
    createTime?: string;
    lastSubmittedTime?: string;
    respondentEmail?: string;
    answers?: Record<string, GoogleFormAnswer>;
  }>;
  nextPageToken?: string;
}

async function googleFetch<T>(url: string, accessToken: string): Promise<T> {
  const res = await googleApiPacer.schedule(() =>
    fetchWithRetry(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })
  );

  return (await res.json()) as T;
}

export async function listDriveForms(
  accessToken: string
): Promise<DriveFileItem[]> {
  const allFiles: DriveFileItem[] = [];
  let pageToken: string | undefined;

  do {
    const params = new URLSearchParams({
      q: "mimeType='application/vnd.google-apps.form' and trashed=false",
      fields: 'nextPageToken,files(id,name,modifiedTime,createdTime)',
      pageSize: '100',
      orderBy: 'modifiedTime desc',
    });
    if (pageToken) {
      params.set('pageToken', pageToken);
    }

    const data = await googleFetch<DriveListResponse>(
      `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
      accessToken
    );

    if (data.files) {
      allFiles.push(...data.files);
    }
    pageToken = data.nextPageToken;
  } while (pageToken);

  return allFiles;
}

async function fetchFormResponseCount(
  accessToken: string,
  formId: string
): Promise<number> {
  let count = 0;
  let pageToken: string | undefined;

  do {
    const params = new URLSearchParams({
      pageSize: '500',
      fields: 'nextPageToken,responses(responseId)',
    });
    if (pageToken) {
      params.set('pageToken', pageToken);
    }

    const data = await googleFetch<FormsResponsesListResponse>(
      `https://forms.googleapis.com/v1/forms/${encodeURIComponent(formId)}/responses?${params.toString()}`,
      accessToken
    );

    count += data.responses?.length ?? 0;
    pageToken = data.nextPageToken;
  } while (pageToken);

  return count;
}

async function fetchFormRecord(
  accountEmail: string,
  accessToken: string,
  driveFile: DriveFileItem
): Promise<FormRecord> {
  const [formMeta, responseCount] = await Promise.all([
    googleFetch<GoogleFormApiResponse>(
      `https://forms.googleapis.com/v1/forms/${encodeURIComponent(driveFile.id)}`,
      accessToken
    ),
    fetchFormResponseCount(accessToken, driveFile.id).catch((err) => {
      if (err instanceof TokenExpiredError) throw err;
      return 0;
    }),
  ]);

  const publishState = formMeta.publishSettings?.publishState;
  let acceptingStatus: FormAcceptingStatus = 'legacy';
  let supportsPublishSettings = false;

  if (publishState && typeof publishState.isAcceptingResponses === 'boolean') {
    supportsPublishSettings = true;
    acceptingStatus = publishState.isAcceptingResponses
      ? 'accepting'
      : 'closed';
  }

  return {
    id: driveFile.id,
    accountEmail,
    title:
      formMeta.info?.title ||
      formMeta.info?.documentTitle ||
      driveFile.name ||
      'Untitled Form',
    description: formMeta.info?.description,
    responderUri:
      formMeta.responderUri ||
      `https://docs.google.com/forms/d/${driveFile.id}/viewform`,
    editorUrl: `https://docs.google.com/forms/d/${driveFile.id}/edit`,
    linkedSheetId: formMeta.linkedSheetId,
    linkedSheetUrl: formMeta.linkedSheetId
      ? `https://docs.google.com/spreadsheets/d/${formMeta.linkedSheetId}/edit`
      : undefined,
    responseCount,
    acceptingStatus,
    supportsPublishSettings,
    modifiedTime: driveFile.modifiedTime,
    createdTime: driveFile.createdTime,
    lastSyncedAt: Date.now(),
    questionCount: formMeta.items?.length ?? 0,
  };
}

export async function syncSingleForm(
  account: LinkedAccount,
  formId: string
): Promise<FormRecord> {
  if (!account.accessToken || account.expiresAt <= Date.now()) {
    throw new TokenExpiredError();
  }

  const driveFile = await googleFetch<DriveFileItem>(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(formId)}?fields=id,name,modifiedTime,createdTime`,
    account.accessToken
  );

  return fetchFormRecord(account.email, account.accessToken, driveFile);
}

export async function syncAccountForms(
  account: LinkedAccount,
  onProgress?: (completed: number, total: number) => void
): Promise<FormRecord[]> {
  if (!account.accessToken || account.expiresAt <= Date.now()) {
    throw new TokenExpiredError();
  }

  const driveFiles = await listDriveForms(account.accessToken);
  const total = driveFiles.length;
  onProgress?.(0, total);

  const results: FormRecord[] = [];
  const CONCURRENCY = 4;

  for (let i = 0; i < driveFiles.length; i += CONCURRENCY) {
    const batch = driveFiles.slice(i, i + CONCURRENCY);
    const batchResults = await Promise.all(
      batch.map((file) =>
        fetchFormRecord(account.email, account.accessToken, file)
      )
    );
    results.push(...batchResults);
    onProgress?.(results.length, total);
  }

  return results;
}

export async function setFormAcceptingResponses(
  accessToken: string,
  formId: string,
  isAcceptingResponses: boolean
): Promise<void> {
  await googleApiPacer.schedule(() =>
    fetchWithRetry(
      `https://forms.googleapis.com/v1/forms/${encodeURIComponent(formId)}:setPublishSettings`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          publishSettings: {
            isPublished: true,
            isAcceptingResponses,
          },
          updateMask: 'publishSettings',
        }),
      }
    )
  );
}

export async function fetchFormFullResponses(
  accessToken: string,
  form: FormRecord
): Promise<{ headers: string[]; rows: FullFormResponseRow[] }> {
  const formDetails = await googleFetch<GoogleFormFullApiResponse>(
    `https://forms.googleapis.com/v1/forms/${encodeURIComponent(form.id)}`,
    accessToken
  );

  const questionMap = new Map<string, string>();
  const orderedHeaders: string[] = [];

  for (const item of formDetails.items ?? []) {
    const qId = item.questionItem?.question?.questionId;
    if (qId) {
      const title = item.title?.trim() || `Question ${orderedHeaders.length + 1}`;
      questionMap.set(qId, title);
      if (!orderedHeaders.includes(title)) {
        orderedHeaders.push(title);
      }
    }
    for (const groupQ of item.questionGroupItem?.questions ?? []) {
      if (groupQ.questionId) {
        const title = item.title?.trim() || `Question ${orderedHeaders.length + 1}`;
        questionMap.set(groupQ.questionId, title);
        if (!orderedHeaders.includes(title)) {
          orderedHeaders.push(title);
        }
      }
    }
  }

  const rows: FullFormResponseRow[] = [];
  let pageToken: string | undefined;

  do {
    const params = new URLSearchParams({ pageSize: '500' });
    if (pageToken) {
      params.set('pageToken', pageToken);
    }

    const data = await googleFetch<GoogleFormFullResponsesList>(
      `https://forms.googleapis.com/v1/forms/${encodeURIComponent(form.id)}/responses?${params.toString()}`,
      accessToken
    );

    for (const resp of data.responses ?? []) {
      const parsedAnswers: Record<string, string> = {};
      for (const [qId, ans] of Object.entries(resp.answers ?? {})) {
        const header = questionMap.get(qId) ?? qId;
        if (!orderedHeaders.includes(header)) {
          orderedHeaders.push(header);
        }
        const textVals =
          ans.textAnswers?.answers?.map((a) => a.value ?? '').filter(Boolean) ?? [];
        const fileVals =
          ans.fileUploadAnswers?.answers
            ?.map((f) => f.fileName || f.fileId || '')
            .filter(Boolean) ?? [];
        parsedAnswers[header] = [...textVals, ...fileVals].join('; ');
      }

      rows.push({
        formId: form.id,
        formTitle: form.title,
        accountEmail: form.accountEmail,
        responseId: resp.responseId,
        submittedAt: resp.lastSubmittedTime || resp.createTime || '',
        respondentEmail: resp.respondentEmail || '',
        answers: parsedAnswers,
      });
    }

    pageToken = data.nextPageToken;
  } while (pageToken);

  return { headers: orderedHeaders, rows };
}

export interface TemplateQuestionSpec {
  title: string;
  required?: boolean;
  type: 'SHORT_TEXT' | 'PARAGRAPH' | 'RADIO';
  options?: string[];
}

export async function createFormFromTemplate(
  account: LinkedAccount,
  title: string,
  description: string,
  questions: TemplateQuestionSpec[]
): Promise<FormRecord> {
  if (!account.accessToken || account.expiresAt <= Date.now()) {
    throw new TokenExpiredError();
  }

  const createdRes = await googleApiPacer.schedule(() =>
    fetchWithRetry('https://forms.googleapis.com/v1/forms', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${account.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        info: {
          title: title.trim() || 'Untitled Form',
          documentTitle: title.trim() || 'Untitled Form',
        },
      }),
    })
  );

  const created = (await createdRes.json()) as GoogleFormApiResponse;
  const formId = created.formId;

  const requests: Array<Record<string, unknown>> = [];
  if (description.trim()) {
    requests.push({
      updateFormInfo: {
        info: { description: description.trim() },
        updateMask: 'description',
      },
    });
  }

  questions.forEach((q, idx) => {
    const questionItem =
      q.type === 'RADIO'
        ? {
            question: {
              required: Boolean(q.required),
              choiceQuestion: {
                type: 'RADIO',
                options: (q.options ?? ['Option 1', 'Option 2']).map((v) => ({
                  value: v,
                })),
              },
            },
          }
        : {
            question: {
              required: Boolean(q.required),
              textQuestion: {
                paragraph: q.type === 'PARAGRAPH',
              },
            },
          };

    requests.push({
      createItem: {
        item: {
          title: q.title,
          questionItem,
        },
        location: { index: idx },
      },
    });
  });

  if (requests.length > 0) {
    await googleApiPacer.schedule(() =>
      fetchWithRetry(
        `https://forms.googleapis.com/v1/forms/${encodeURIComponent(formId)}:batchUpdate`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${account.accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ requests }),
        }
      )
    );
  }

  return syncSingleForm(account, formId);
}
