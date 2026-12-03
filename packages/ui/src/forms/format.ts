export function decimalSeparator(locale?: string): '.' | ',' {
  if (!locale) return '.';
  try {
    return new Intl.NumberFormat(locale).format(1.5).includes(',') ? ',' : '.';
  } catch {
    return '.';
  }
}

/** Accepts ',' or '.' as the decimal separator; no grouping. Returns undefined when the text is not a number. */
export function parseNumber(text: string): number | null | undefined {
  const trimmed = text.trim().replace(/\s/g, '').replace('−', '-');
  if (trimmed === '') return null;
  if (!/^[-+]?(\d+([.,]\d*)?|[.,]\d+)$/.test(trimmed)) return undefined;
  const n = Number(trimmed.replace(',', '.'));
  return Number.isFinite(n) ? n : undefined;
}

export function formatNumber(n: number | null, decimals: number | undefined, locale?: string): string {
  if (n === null || !Number.isFinite(n)) return '';
  const text = decimals === undefined ? String(n) : n.toFixed(decimals);
  return text.replace('.', decimalSeparator(locale));
}

export function countDecimals(n: number): number {
  const text = String(n);
  if (text.includes('e-')) return Number(text.split('e-')[1]);
  return text.split('.')[1]?.length ?? 0;
}

export function roundTo(n: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(n * factor) / factor;
}

export type DateTimeMode = 'date' | 'time' | 'datetime';

interface DateOrder {
  order: 'dmy' | 'mdy' | 'ymd';
  separator: string;
}

const DOT_LOCALES = ['tr', 'de', 'ru', 'uk', 'pl', 'cs', 'sk', 'fi', 'nb', 'no', 'da', 'ro', 'az', 'hr', 'sr', 'bg'];
const SLASH_LOCALES = ['fr', 'es', 'it', 'pt', 'el', 'ar'];

export function dateOrderFor(locale?: string): DateOrder {
  const lang = (locale ?? '').toLowerCase();
  const primary = lang.split(/[-_]/)[0];
  if (lang === 'en-us') return { order: 'mdy', separator: '/' };
  if (DOT_LOCALES.includes(primary)) return { order: 'dmy', separator: '.' };
  if (primary === 'en' || SLASH_LOCALES.includes(primary)) return { order: 'dmy', separator: '/' };
  return { order: 'ymd', separator: '-' };
}

export function dateTimePattern(mode: DateTimeMode, locale?: string): string {
  const { order, separator } = dateOrderFor(locale);
  const parts = { dmy: ['dd', 'MM', 'yyyy'], mdy: ['MM', 'dd', 'yyyy'], ymd: ['yyyy', 'MM', 'dd'] }[order];
  const date = parts.join(separator);
  if (mode === 'date') return date;
  if (mode === 'time') return 'HH:mm';
  return `${date} HH:mm`;
}

const pad = (n: number, width = 2) => String(n).padStart(width, '0');

export function formatDateTime(value: Date | null, mode: DateTimeMode, locale?: string): string {
  if (!value || Number.isNaN(value.getTime())) return '';
  const { order, separator } = dateOrderFor(locale);
  const d = pad(value.getDate());
  const m = pad(value.getMonth() + 1);
  const y = pad(value.getFullYear(), 4);
  const date = { dmy: [d, m, y], mdy: [m, d, y], ymd: [y, m, d] }[order].join(separator);
  const time = `${pad(value.getHours())}:${pad(value.getMinutes())}`;
  if (mode === 'date') return date;
  if (mode === 'time') return time;
  return `${date} ${time}`;
}

function parseTime(text: string): [number, number] | undefined {
  const match = /^(\d{1,2})[:.](\d{2})$/.exec(text) ?? /^(\d{2})(\d{2})$/.exec(text);
  if (!match) return undefined;
  const h = Number(match[1]);
  const min = Number(match[2]);
  return h <= 23 && min <= 59 ? [h, min] : undefined;
}

function parseDate(text: string, locale?: string): [number, number, number] | undefined {
  const parts = text.split(/[./-]/);
  if (parts.length !== 3 || parts.some((p) => !/^\d+$/.test(p))) return undefined;
  let y: string;
  let m: string;
  let d: string;
  // A leading four-digit year is ISO in every locale.
  if (parts[0].length === 4) [y, m, d] = parts;
  else if (dateOrderFor(locale).order === 'mdy') [m, d, y] = parts;
  else [d, m, y] = parts;
  if (y.length !== 4 || m.length > 2 || d.length > 2) return undefined;
  return [Number(y), Number(m), Number(d)];
}

function validDate(y: number, m: number, d: number, h: number, min: number): Date | undefined {
  const date = new Date(y, m - 1, d, h, min, 0, 0);
  const same =
    date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d && date.getHours() === h;
  return same ? date : undefined;
}

/**
 * Parses typed text in local time. Returns null for empty text and undefined when it is invalid.
 * In 'time' mode the date part comes from base (default: today).
 */
export function parseDateTime(
  text: string,
  mode: DateTimeMode,
  locale?: string,
  base: Date | null = null,
): Date | null | undefined {
  const trimmed = text.trim().replace(/\s+/g, ' ');
  if (trimmed === '') return null;

  if (mode === 'time') {
    const time = parseTime(trimmed);
    if (!time) return undefined;
    const day = base && !Number.isNaN(base.getTime()) ? base : new Date();
    return validDate(day.getFullYear(), day.getMonth() + 1, day.getDate(), time[0], time[1]);
  }

  const [datePart, timePart, ...extra] = trimmed.replace('T', ' ').split(' ');
  if (extra.length > 0) return undefined;
  const date = parseDate(datePart, locale);
  if (!date) return undefined;
  if (mode === 'date') return timePart === undefined ? validDate(date[0], date[1], date[2], 0, 0) : undefined;
  if (timePart === undefined) return undefined;
  const time = parseTime(timePart);
  if (!time) return undefined;
  return validDate(date[0], date[1], date[2], time[0], time[1]);
}
