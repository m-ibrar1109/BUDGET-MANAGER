import type { Transaction, TransactionType } from '../types'
import { categories } from '../data/categories'

export interface CsvImportResult {
  transactions: Transaction[]
  errors: string[]
  imported: number
  skipped: number
}

const REQUIRED_COLUMNS = ['title', 'amount', 'type', 'category', 'date']

interface CsvRow {
  [header: string]: string
}

const categoriesList = categories.map((c) => c.name)

/** Minimal RFC-4180 parser supporting quoted fields, escaped quotes, and newlines. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false

  // Normalize line endings
  const clean = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n')

  for (let i = 0; i < clean.length; i++) {
    const char = clean[i]

    if (inQuotes) {
      if (char === '"') {
        if (clean[i + 1] === '"') {
          field += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        field += char
      }
    } else {
      if (char === '"') {
        inQuotes = true
      } else if (char === ',') {
        row.push(field)
        field = ''
      } else if (char === '\n') {
        row.push(field)
        rows.push(row)
        row = []
        field = ''
      } else {
        field += char
      }
    }
  }

  // Flush final field/row
  if (field.length > 0 || row.length > 0) {
    row.push(field)
    rows.push(row)
  }

  // Drop trailing empty rows
  return rows.filter((r) => r.some((cell) => cell.trim() !== ''))
}

function parseAmount(raw: string): number | null {
  if (!raw) return null
  // Strip currency symbols, spaces, and thousand separators.
  const cleaned = raw.replace(/[^\d.\-]/g, '')
  const value = Number(cleaned)
  return Number.isFinite(value) && value > 0 ? value : null
}

function parseDate(raw: string): string | null {
  if (!raw) return null
  // Accept YYYY-MM-DD or DD/MM/YYYY or MM/DD/YYYY (prefer ISO)
  const trimmed = raw.trim()
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed)
  if (iso) {
    const d = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]))
    if (!isNaN(d.getTime())) return trimmed
  }
  const dmy = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed)
  if (dmy) {
    // Assume DD/MM/YYYY for ambiguous slash dates (common in exports)
    const d = new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]))
    if (!isNaN(d.getTime())) {
      const mm = String(d.getMonth() + 1).padStart(2, '0')
      const dd = String(d.getDate()).padStart(2, '0')
      return `${d.getFullYear()}-${mm}-${dd}`
    }
  }
  return null
}

function normalizeCategory(raw: string): string | null {
  if (!raw) return null
  const trimmed = raw.trim()
  // Match exact or case-insensitive name
  const match = categoriesList.find(
    (c) => c.toLowerCase() === trimmed.toLowerCase(),
  )
  if (match) return match
  // Try fuzzy: startsWith
  const partial = categoriesList.find(
    (c) => c.toLowerCase().startsWith(trimmed.toLowerCase()),
  )
  return partial ?? null
}

/**
 * Build a transaction record from parsed CSV cells. Returns null on failure
 * with a reason, which is collected into the error/skipped lists.
 */
export function rowToTransaction(row: CsvRow, rowNumber: number): Transaction | null {
  const title = (row.title ?? '').trim()
  if (!title) {
    console.warn(`CSV row ${rowNumber}: missing title`)
    return null
  }

  const amount = parseAmount(row.amount ?? '')
  if (amount === null) {
    console.warn(`CSV row ${rowNumber}: invalid amount "${row.amount}"`)
    return null
  }

  const rawType = (row.type ?? '').trim().toLowerCase()
  let type: TransactionType
  if (rawType === 'income' || rawType === 'in' || rawType === 'credit') type = 'income'
  else if (rawType === 'expense' || rawType === 'out' || rawType === 'debit') type = 'expense'
  else return null

  const rawCategory = (row.category ?? '').trim()
  const category = normalizeCategory(rawCategory) ?? 'Other'
  if (!rawCategory) {
    console.warn(`CSV row ${rowNumber}: missing category, defaulting to Other`)
  }

  const date = parseDate(row.date ?? '')
  if (!date) {
    console.warn(`CSV row ${rowNumber}: invalid date "${row.date}"`)
    return null
  }

  return {
    id: `csv-${Date.now()}-${rowNumber}-${Math.random().toString(36).slice(2, 8)}`,
    title,
    amount,
    type,
    category,
    date,
    note: (row.note ?? '').trim() || undefined,
  }
}

/**
 * Parse and validate an uploaded CSV. Returns parsed rows plus errors.
 * Rows that fail validation are skipped and reported; valid ones are imported.
 */
export function importCsv(text: string): CsvImportResult {
  const errors: string[] = []
  const transactions: Transaction[] = []

  if (!text || !text.trim()) {
    return { transactions: [], errors: ['The file is empty.'], imported: 0, skipped: 0 }
  }

  const rows = parseCsv(text)
  if (rows.length === 0) {
    return { transactions: [], errors: ['No data rows found.'], imported: 0, skipped: 0 }
  }

  // Header detection: first row must contain required columns.
  const headerMap: Record<string, number> = {}
  const header = rows[0].map((h) => h.trim().toLowerCase())
  let headerIndex = 0
  for (const col of REQUIRED_COLUMNS) {
    const idx = header.indexOf(col)
    if (idx === -1) {
      errors.push(`Missing required column: "${col}"`)
      headerIndex = -1
      break
    }
    headerMap[col] = idx
  }
  if (headerIndex === -1) {
    return { transactions: [], errors, imported: 0, skipped: rows.length - 1 }
  }

  let skipped = 0
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i]
    const mapped: CsvRow = {}
    for (const col of REQUIRED_COLUMNS) {
      mapped[col] = row[headerMap[col]] ?? ''
    }
    // Optional note column
    const noteIdx = header.indexOf('note')
    if (noteIdx !== -1) mapped.note = row[noteIdx] ?? ''

    const tx = rowToTransaction(mapped, i + 1)
    if (tx) transactions.push(tx)
    else skipped++
  }

  if (transactions.length === 0) {
    errors.push('No valid rows could be imported. Check your file format.')
  }

  return { transactions, errors, imported: transactions.length, skipped }
}

/** Serialize transactions to a clean CSV string. */
export function toCsv(transactions: Transaction[]): string {
  const header = ['title', 'amount', 'type', 'category', 'date', 'note']
  const escape = (value: string | number | undefined): string => {
    const s = value === undefined || value === null ? '' : String(value)
    if (/[",\n]/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`
    }
    return s
  }
  const lines = [header.join(',')]
  for (const tx of transactions) {
    lines.push(
      [
        escape(tx.title),
        tx.amount.toFixed(2),
        escape(tx.type),
        escape(tx.category),
        escape(tx.date),
        escape(tx.note),
      ].join(','),
    )
  }
  return lines.join('\n')
}
