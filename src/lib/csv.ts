import type { OrderRow } from "./analytics";

const parseCsvLine = (line: string) => {
  const fields: string[] = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"' && line[index + 1] === '"') { field += '"'; index += 1; }
    else if (character === '"') quoted = !quoted;
    else if (character === "," && !quoted) { fields.push(field); field = ""; }
    else field += character;
  }
  fields.push(field);
  return fields;
};

export function parseOrderCsv(csv: string): OrderRow[] {
  const lines = csv.trim().split(/\r?\n/).filter(Boolean);
  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).filter((line) => !line.startsWith("#") || line.includes(",")).map((line) => {
    const values = parseCsvLine(line);
    const record = Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
    return {
      ...record,
      is_repeat_customer: record.is_repeat_customer === "true",
      quantity: Number(record.quantity), unit_price: Number(record.unit_price),
      discount_amount: Number(record.discount_amount), line_total: Number(record.line_total),
      returned: record.returned === "true", return_date: record.return_date || null,
      return_reason: record.return_reason || null, refund_amount: Number(record.refund_amount || 0),
    } as OrderRow;
  });
}

