import type { CurrencyCode } from '../types/finance';

export const CURRENCY_CONFIG: Record<
  CurrencyCode,
  { symbol: string; locale: string; label: string }
> = {
  INR: { symbol: '₹', locale: 'en-IN', label: 'Indian Rupee (₹)' },
  USD: { symbol: '$', locale: 'en-US', label: 'US Dollar ($)' },
  EUR: { symbol: '€', locale: 'de-DE', label: 'Euro (€)' },
  GBP: { symbol: '£', locale: 'en-GB', label: 'British Pound (£)' },
};

export function formatCurrency(
  amount: number,
  currency: CurrencyCode = 'INR',
  options?: { maximumFractionDigits?: number; showSign?: boolean }
): string {
  const config = CURRENCY_CONFIG[currency] ?? CURRENCY_CONFIG.INR;
  const maxDigits = options?.maximumFractionDigits ?? (Number.isInteger(amount) ? 0 : 2);
  const absFormatted = new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDigits,
  }).format(Math.abs(amount));

  if (amount < 0) {
    return `-${absFormatted}`;
  }
  if (options?.showSign && amount > 0) {
    return `+${absFormatted}`;
  }
  return absFormatted;
}

export function formatCompactCurrency(amount: number, currency: CurrencyCode = 'INR'): string {
  const config = CURRENCY_CONFIG[currency] ?? CURRENCY_CONFIG.INR;
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';

  if (currency === 'INR') {
    if (abs >= 10000000) {
      return `${sign}${config.symbol}${(abs / 10000000).toFixed(2)}Cr`;
    }
    if (abs >= 100000) {
      return `${sign}${config.symbol}${(abs / 100000).toFixed(2)}L`;
    }
    if (abs >= 1000) {
      return `${sign}${config.symbol}${(abs / 1000).toFixed(1)}k`;
    }
  } else {
    if (abs >= 1000000) {
      return `${sign}${config.symbol}${(abs / 1000000).toFixed(2)}M`;
    }
    if (abs >= 1000) {
      return `${sign}${config.symbol}${(abs / 1000).toFixed(1)}k`;
    }
  }
  return formatCurrency(amount, currency);
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const [year, month, day] = parts;
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split('-').map(Number);
  if (!year || !month) return monthKey;
  const date = new Date(Date.UTC(year, month - 1, 1));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function getMonthKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function getTodayIsoDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function escapeCsvCell(value: string | number): string {
  const raw = String(value ?? '');
  if (/[",\n\r]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}
