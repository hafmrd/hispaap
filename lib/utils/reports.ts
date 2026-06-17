export type ReportRow = Record<string, string | number | null | undefined>;

export function downloadCsv(filename: string, rows: ReportRow[]) {
  if (rows.length === 0) return;

  const headers = Object.keys(rows[0]);
  const escape = (value: unknown) => {
    const str = value === null || value === undefined ? "" : String(value);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csv = [
    headers.join(","),
    ...rows.map((row) => headers.map((h) => escape(row[h])).join(",")),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function generateReportHtml(options: {
  title: string;
  subtitle?: string;
  filters?: string[];
  headers: string[];
  rows: (string | number | null | undefined)[][];
  totals?: (string | number | null | undefined)[];
  generatedAt?: string;
}) {
  const {
    title,
    subtitle,
    filters = [],
    headers,
    rows,
    totals,
    generatedAt,
  } = options;

  const cell = (value: unknown) =>
    value === null || value === undefined ? "" : String(value);

  return `<!DOCTYPE html>
<html lang="es-DO">
<head>
  <meta charset="UTF-8" />
  <title>${title}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #1f2937;
      font-size: 11px;
      line-height: 1.4;
      margin: 0;
      padding: 0;
    }
    .header {
      border-bottom: 2px solid #111827;
      padding-bottom: 12px;
      margin-bottom: 16px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .header-left h1 {
      margin: 0;
      font-size: 20px;
      color: #111827;
    }
    .header-left p {
      margin: 4px 0 0;
      color: #4b5563;
    }
    .header-right {
      text-align: right;
      color: #374151;
    }
    .header-right strong {
      display: block;
      font-size: 14px;
    }
    h2 {
      margin: 0 0 4px;
      font-size: 14px;
    }
    .subtitle {
      color: #4b5563;
      margin-bottom: 12px;
    }
    .filters {
      margin-bottom: 12px;
      color: #374151;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 12px;
    }
    th, td {
      border: 1px solid #d1d5db;
      padding: 6px 8px;
      text-align: left;
    }
    th {
      background: #f3f4f6;
      font-weight: 600;
      text-transform: uppercase;
      font-size: 10px;
    }
    td { vertical-align: top; }
    tr:nth-child(even) { background: #f9fafb; }
    .text-right { text-align: right; }
    .totals {
      background: #f3f4f6;
      font-weight: 600;
    }
    .footer {
      margin-top: 16px;
      font-size: 9px;
      color: #6b7280;
      border-top: 1px solid #e5e7eb;
      padding-top: 8px;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="header-left">
      <h1>Hispanoamericano</h1>
      <p>Sistema de Control de Flotilla</p>
    </div>
    <div class="header-right">
      <strong>${title}</strong>
      ${subtitle ? `<p>${subtitle}</p>` : ""}
      ${generatedAt ? `<p>Generado: ${generatedAt}</p>` : ""}
    </div>
  </div>

  <h2>${title}</h2>
  ${subtitle ? `<p class="subtitle">${subtitle}</p>` : ""}

  ${filters.length > 0 ? `<div class="filters"><strong>Filtros:</strong> ${filters.join(" | ")}</div>` : ""}

  <table>
    <thead>
      <tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr>
    </thead>
    <tbody>
      ${rows
        .map(
          (row) =>
            `<tr>${row.map((v) => `<td>${cell(v)}</td>`).join("")}</tr>`
        )
        .join("")}
      ${totals ? `<tr class="totals">${totals.map((v) => `<td>${cell(v)}</td>`).join("")}</tr>` : ""}
    </tbody>
  </table>

  <div class="footer">
    Documento generado automáticamente por Hispaap. Los montos están en RD$.
  </div>
</body>
</html>`;
}
