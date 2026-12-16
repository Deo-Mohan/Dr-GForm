import type { FormRecord, TagDefinition } from '../types/gform';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function openPrintableReport(
  forms: FormRecord[],
  formTags: Record<string, string[]>,
  tags: TagDefinition[]
): void {
  const tagMap = new Map(tags.map((t) => [t.id, t.label]));
  const totalResponses = forms.reduce((sum, f) => sum + f.responseCount, 0);
  const acceptingCount = forms.filter(
    (f) => f.acceptingStatus === 'accepting'
  ).length;

  const rowsHtml = forms
    .map((f) => {
      const tagLabels = (formTags[f.id] ?? [])
        .map((id) => tagMap.get(id))
        .filter(Boolean)
        .join(', ');
      return `<tr>
        <td>${escapeHtml(f.title)}</td>
        <td>${escapeHtml(f.accountEmail)}</td>
        <td>${escapeHtml(f.acceptingStatus.toUpperCase())}</td>
        <td style="text-align:right;font-weight:600;">${f.responseCount.toLocaleString()}</td>
        <td>${escapeHtml(tagLabels || '—')}</td>
        <td>${escapeHtml(new Date(f.modifiedTime).toLocaleDateString())}</td>
      </tr>`;
    })
    .join('');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Dr. GForm — Executive Summary Report</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #18181b; padding: 32px; max-width: 1000px; margin: 0 auto; }
    h1 { margin: 0 0 4px; font-size: 22px; }
    .sub { color: #52525b; font-size: 12px; margin-bottom: 20px; }
    .kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 24px; }
    .kpi { border: 1px solid #e4e4e7; border-radius: 10px; padding: 12px 16px; }
    .kpi-label { font-size: 11px; color: #71717a; text-transform: uppercase; font-weight: 600; }
    .kpi-val { font-size: 22px; font-weight: 700; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border-bottom: 1px solid #e4e4e7; padding: 8px 10px; text-align: left; }
    th { background: #f4f4f5; font-size: 11px; text-transform: uppercase; color: #52525b; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <h1>Dr. GForm — Executive Forms Summary</h1>
  <div class="sub">Generated on ${escapeHtml(new Date().toLocaleString())}</div>
  <div class="kpis">
    <div class="kpi"><div class="kpi-label">Total Forms</div><div class="kpi-val">${forms.length}</div></div>
    <div class="kpi"><div class="kpi-label">Total Responses</div><div class="kpi-val">${totalResponses.toLocaleString()}</div></div>
    <div class="kpi"><div class="kpi-label">Accepting Now</div><div class="kpi-val">${acceptingCount}</div></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Form Title</th>
        <th>Owner Account</th>
        <th>Status</th>
        <th style="text-align:right;">Responses</th>
        <th>Tags</th>
        <th>Updated</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=960,height=720');
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
  }
}
