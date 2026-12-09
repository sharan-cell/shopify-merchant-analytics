import type { DateRange } from "./analytics";

export const SUPPORTED_DATE_PERIODS = [
  "last week",
  "this week",
  "last month",
  "this month",
  "last 7 days",
  "last 30 days",
] as const;

export type DatePeriod = (typeof SUPPORTED_DATE_PERIODS)[number];
export type ResolvedDateRange = DateRange & { period: DatePeriod };

export class UnsupportedDateRangeError extends Error {
  constructor(phrase: string) {
    super(`Unsupported date range: "${phrase}". Supported ranges: ${SUPPORTED_DATE_PERIODS.join(", ")}.`);
    this.name = "UnsupportedDateRangeError";
  }
}

/** Resolve one of the supported periods using calendar date arithmetic only. */
export function resolveDateRange(phrase: string, referenceDate: string | Date): ResolvedDateRange {
  const normalized = phrase.trim().toLowerCase();
  if (!(SUPPORTED_DATE_PERIODS as readonly string[]).includes(normalized)) {
    throw new UnsupportedDateRangeError(phrase);
  }
  const period = normalized as DatePeriod;
  const today = parseDateOnly(referenceDate);
  const endDate = formatDate(today);
  const weekday = (today.getUTCDay() + 6) % 7; // Monday = 0
  let start: Date;

  switch (period) {
    case "last week":
      start = addDays(today, -weekday - 7);
      return { startDate: formatDate(start), endDate: formatDate(addDays(start, 6)), period };
    case "this week":
      start = addDays(today, -weekday);
      break;
    case "last month":
      start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 1, 1));
      return {
        startDate: formatDate(start),
        endDate: formatDate(new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 0))),
        period,
      };
    case "this month":
      start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
      break;
    case "last 7 days":
      start = addDays(today, -6);
      break;
    case "last 30 days":
      start = addDays(today, -29);
      break;
  }

  return { startDate: formatDate(start), endDate, period };
}

/** Normalize Date|string values to YYYY-MM-DD without local timezone conversion. */
export function toDateOnly(value: string | Date): string {
  return formatDate(parseDateOnly(value));
}

function parseDateOnly(value: string | Date): Date {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) throw new RangeError("Invalid reference date.");
    return new Date(Date.UTC(value.getFullYear(), value.getMonth(), value.getDate()));
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) throw new RangeError(`Invalid date-only value: "${value}". Expected YYYY-MM-DD.`);
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  if (formatDate(date) !== value) throw new RangeError(`Invalid calendar date: "${value}".`);
  return date;
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

function formatDate(date: Date): string {
  return `${date.getUTCFullYear().toString().padStart(4, "0")}-${(date.getUTCMonth() + 1).toString().padStart(2, "0")}-${date.getUTCDate().toString().padStart(2, "0")}`;
}
