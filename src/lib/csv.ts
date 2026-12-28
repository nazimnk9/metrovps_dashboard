const FORMULA = /^[=+\-@\t\r]/;

/** Spreadsheet-safe CSV: UTF-8 BOM for Excel, quoted delimiters, and formulas neutralised. */
export function csv(rows: (string | number | undefined)[][]) {
  const cell = (value: string | number | undefined) => {
    let text = value === undefined ? "" : String(value);
    if (typeof value === "string" && FORMULA.test(text)) text = `'${text}`;
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  return `\uFEFF${rows.map((row) => row.map(cell).join(",")).join("\r\n")}\r\n`;
}
