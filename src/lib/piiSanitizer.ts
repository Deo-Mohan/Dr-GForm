import type { FullFormResponseRow } from './googleApi';

const SENSITIVE_HEADER_KEYWORDS = [
  'name',
  'email',
  'e-mail',
  'phone',
  'mobile',
  'whatsapp',
  'contact',
  'roll',
  'reg',
  'registration',
  'enrollment',
  'enrolment',
  'address',
  'aadhaar',
  'aadhar',
  'pan',
  'dob',
  'birth',
];

const EMAIL_REGEX = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const PHONE_REGEX = /(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3,5}\)?[\s-]?)?\d{6,10}\b/g;

export interface SanitizedDataset {
  allowedHeaders: string[];
  redactedColumns: string[];
  inlineRedactionsCount: number;
  sanitizedRows: Array<Record<string, string>>;
}

function isSensitiveHeader(header: string): boolean {
  const lower = header.toLowerCase();
  return SENSITIVE_HEADER_KEYWORDS.some((kw) => lower.includes(kw));
}

export function sanitizeResponsesForAi(
  headers: string[],
  rows: FullFormResponseRow[],
  maxRows = 120
): SanitizedDataset {
  const allowedHeaders: string[] = [];
  const redactedColumns: string[] = [];

  for (const h of headers) {
    if (isSensitiveHeader(h)) {
      redactedColumns.push(h);
    } else {
      allowedHeaders.push(h);
    }
  }

  let inlineRedactionsCount = 0;
  const sliced = rows.slice(0, maxRows);

  const sanitizedRows = sliced.map((row) => {
    const cleanRow: Record<string, string> = {};
    for (const header of allowedHeaders) {
      let val = row.answers[header] ?? '';
      if (!val) continue;

      const emailMatches = val.match(EMAIL_REGEX);
      if (emailMatches) {
        inlineRedactionsCount += emailMatches.length;
        val = val.replace(EMAIL_REGEX, '[EMAIL]');
      }

      const phoneMatches = val.match(PHONE_REGEX);
      if (phoneMatches) {
        inlineRedactionsCount += phoneMatches.length;
        val = val.replace(PHONE_REGEX, '[PHONE]');
      }

      cleanRow[header] = val;
    }
    return cleanRow;
  });

  return {
    allowedHeaders,
    redactedColumns,
    inlineRedactionsCount,
    sanitizedRows,
  };
}
