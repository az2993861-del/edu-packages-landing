import type { Language } from '@/lib/types';

export function formatNumber(value: number, lang: Language): string {
  return new Intl.NumberFormat(lang === 'fa' ? 'fa-IR' : 'en-US').format(value);
}

export function formatToman(amount: number | null | undefined, lang: Language): string {
  if (amount === null || amount === undefined) {
    return lang === 'fa' ? 'قیمت در انتظار تنظیم مدیر' : 'Price pending configuration';
  }
  const formatted = new Intl.NumberFormat(lang === 'fa' ? 'fa-IR' : 'en-US').format(amount);
  return lang === 'fa' ? `${formatted} تومان` : `${formatted} Toman`;
}

export function formatDate(isoDate: string, lang: Language, includeTime = false): string {
  try {
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return isoDate;
    const locale = lang === 'fa' ? 'fa-IR-u-ca-persian' : 'en-US';
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    }).format(d);
  } catch {
    return isoDate;
  }
}

export function safeUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
