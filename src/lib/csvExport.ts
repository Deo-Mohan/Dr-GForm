import type { FullFormResponseRow } from './googleApi';

function escapeCsvCell(value: string): string {
  const normalized = value.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (/[",\n]/.test(normalized)) {
    return `"${normalized.replace(/"/g, '""')}"`;
  }
  return normalized;
}

export function buildResponsesCsv(
  questionHeaders: string[],
  rows: FullFormResponseRow[],
  includeFormMetadataColumns: boolean
): string {
  const baseHeaders = includeFormMetadataColumns
    ? ['Form Title', 'Owner Account', 'Submitted At', 'Respondent Email']
    : ['Submitted At', 'Respondent Email'];

  const allHeaders = [...baseHeaders, ...questionHeaders];
  const lines: string[] = [allHeaders.map(escapeCsvCell).join(',')];

  for (const row of rows) {
    const baseValues = includeFormMetadataColumns
      ? [row.formTitle, row.accountEmail, row.submittedAt, row.respondentEmail]
      : [row.submittedAt, row.respondentEmail];
    const answerValues = questionHeaders.map((h) => row.answers[h] ?? '');
    lines.push([...baseValues, ...answerValues].map(escapeCsvCell).join(','));
  }

  // Prefix UTF-8 BOM for seamless Microsoft Excel compatibility
  return `\uFEFF${lines.join('\r\n')}`;
}

export function downloadCsvFile(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
