import { fetchWithRetry, googleApiPacer } from './httpClient';
import type { FormRecord, TagDefinition } from '../types/gform';

interface CreateSpreadsheetResponse {
  spreadsheetId: string;
  spreadsheetUrl: string;
}

export async function createSummarySpreadsheet(
  accessToken: string,
  title = 'Dr. GForm — HOD Summary Dashboard'
): Promise<CreateSpreadsheetResponse> {
  const res = await googleApiPacer.schedule(() =>
    fetchWithRetry('https://sheets.googleapis.com/v4/spreadsheets', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        properties: { title },
        sheets: [{ properties: { title: 'Summary' } }],
      }),
    })
  );

  return (await res.json()) as CreateSpreadsheetResponse;
}

export async function writeSummaryToSpreadsheet(
  accessToken: string,
  spreadsheetId: string,
  forms: FormRecord[],
  formTags: Record<string, string[]>,
  tags: TagDefinition[]
): Promise<void> {
  const tagMap = new Map(tags.map((t) => [t.id, t.label]));
  const syncedAt = new Date().toLocaleString();

  const header = [
    'Form Title',
    'Owner Account',
    'Status',
    'Responses',
    'Tags',
    'Last Updated',
    'Live Form Link',
    'Linked Sheet',
    'Last Synced',
  ];

  const rows = forms.map((form) => {
    const labelList = (formTags[form.id] ?? [])
      .map((id) => tagMap.get(id))
      .filter(Boolean)
      .join(', ');

    return [
      form.title,
      form.accountEmail,
      form.acceptingStatus.toUpperCase(),
      form.responseCount,
      labelList || '-',
      new Date(form.modifiedTime).toLocaleDateString(),
      form.responderUri,
      form.linkedSheetUrl || '-',
      syncedAt,
    ];
  });

  await googleApiPacer.schedule(() =>
    fetchWithRetry(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/Summary!A:I:clear`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    )
  );

  await googleApiPacer.schedule(() =>
    fetchWithRetry(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/Summary!A1?valueInputOption=USER_ENTERED`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          range: 'Summary!A1',
          majorDimension: 'ROWS',
          values: [header, ...rows],
        }),
      }
    )
  );
}
