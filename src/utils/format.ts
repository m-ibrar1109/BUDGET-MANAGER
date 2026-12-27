import type { Currency } from '../types'

export const currencySymbol: Record<Currency, string> = {
  PKR: 'Rs',
  USD: '$',
  EUR: '€',
  GBP: '£',
}

/** Compact notation for axis labels: e.g. "145k", "1.2M". */
export function compactCurrency(
  amount: number,
  currency: Currency = 'PKR',
  locale = 'en-PK',
): string {
  const symbol = currencySymbol[currency]
  if (Math.abs(amount) >= 1_000_000) return `${symbol}${(amount / 1_000_000).toFixed(1)}M`
  if (Math.abs(amount) >= 10_000) return `${symbol}${(amount / 1000).toFixed(1)}k`
  if (Math.abs(amount) >= 1000) return `${symbol}${(amount / 1000).toFixed(0)}k`
  return `${symbol}${amount.toLocaleString(locale, { maximumFractionDigits: 0 })}`
}

/** Full currency formatting: Rs 145,000 or $1,200.50. */
export function formatCurrency(
  amount: number,
  currency: Currency = 'PKR',
  locale = 'en-PK',
): string {
  const symbols: Record<Currency, string> = {
    PKR: 'Rs',
    USD: '$',
    EUR: '€',
    GBP: '£',
  }
  const symbol = symbols[currency]
  const numberFormat = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
  return `${symbol} ${numberFormat.format(Math.abs(amount))}`
}

/** Signed currency for income/expense deltas. */
export function formatSignedCurrency(
  amount: number,
  currency: Currency = 'PKR',
  locale = 'en-PK',
): string {
  const sign = amount >= 0 ? '+' : '−'
  return `${sign}${formatCurrency(Math.abs(amount), currency, locale)}`
}

// (unused removed)

export function formatDate(dateISO: string, locale = 'en-PK', withYear = true): string {
  const d = new Date(`${dateISO}T00:00:00`)
  if (isNaN(d.getTime())) return dateISO
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    ...(withYear ? { year: 'numeric' } : {}),
  }).format(d)
}

export function formatDateShort(dateISO: string): string {
  const d = new Date(`${dateISO}T00:00:00`)
  if (isNaN(d.getTime())) return dateISO
  return new Intl.DateTimeFormat('en-PK', { day: 'numeric', month: 'short' }).format(d)
}

export function toISO(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function todayISO(): string {
  return toISO(new Date())
}

export function monthKey(dateISO: string): string {
  return dateISO.slice(0, 7)
}

export function currentMonthKey(): string {
  return toISO(new Date()).slice(0, 7)
}

export function monthLabel(month: string): string {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(y, (m ?? 1) - 1, 1)
  return new Intl.DateTimeFormat('en-PK', { month: 'long', year: 'numeric' }).format(d)
}

export function previousMonth(month: string): string {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(y, (m ?? 1) - 2, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function lastNMonths(month: string, n: number): string[] {
  const [y, m] = month.split('-').map(Number)
  const result: string[] = []
  let cy = y
  let cm = (m ?? 1) - 1
  for (let i = 0; i < n; i++) {
    result.unshift(`${cy}-${String(cm + 1).padStart(2, '0')}`)
    cm -= 1
    if (cm < 0) {
      cm = 11
      cy -= 1
    }
  }
  return result
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-PK', {
    maximumFractionDigits: 0,
  }).format(n)
}

export function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`
}

export function formatPercentSigned(value: number): string {
  const sign = value >= 0 ? '+' : '−'
  return `${sign}${Math.round(Math.abs(value) * 100)}%`
}

export function parseDateSafe(dateISO: string): Date | null {
  const d = new Date(`${dateISO}T00:00:00`)
  return isNaN(d.getTime()) ? null : d
}

export function daysBetween(a: string, b: string): number {
  const da = parseDateSafe(a)
  const db = parseDateSafe(b)
  if (!da || !db) return 0
  return Math.round((db.getTime() - da.getTime()) / (1000 * 60 * 60 * 24))
}
