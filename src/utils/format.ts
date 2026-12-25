const LOCALE = 'en-MY';
const TIME_ZONE = 'Asia/Kuala_Lumpur';
const currencyLabel = import.meta.env.VITE_CURRENCY_LABEL?.trim();

const countFormat = new Intl.NumberFormat(LOCALE);
const amountFormat = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const percentFormat = new Intl.NumberFormat(LOCALE, { style: 'percent', maximumFractionDigits: 1 });
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: TIME_ZONE,
});
const longDateFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: TIME_ZONE,
});
const timeFormat = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: TIME_ZONE,
});

export const formatCount = (value: number) => countFormat.format(value);

/** The API gives no currency, so none is shown unless one is configured. */
export const formatAmount = (value: number) =>
  currencyLabel ? `${currencyLabel} ${amountFormat.format(value)}` : amountFormat.format(value);

export const formatShare = (part: number, whole: number) =>
  percentFormat.format(whole > 0 ? part / whole : 0);

export function formatDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '—' : dateFormat.format(date);
}

export const formatLongDate = (date: Date) => longDateFormat.format(date);
export const formatTime = (date: Date) => timeFormat.format(date);
