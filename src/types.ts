export type TransactionType = 'expense' | 'income'

export interface Transaction {
  id: string
  title: string
  amount: number
  type: TransactionType
  category: string
  date: string // YYYY-MM-DD
  note?: string
}

export type Currency = 'PKR' | 'USD' | 'EUR' | 'GBP'

export interface Budget {
  id: string
  category: string | null // null = overall budget
  limit: number
  period: 'monthly'
}

export interface Category {
  id: string
  name: string
  color: string
  icon: string // Lucide icon name, resolved in components
  keywords: string[]
}

export interface FilterState {
  search: string
  category: string | 'all'
  type: 'all' | TransactionType
  month: string // YYYY-MM or 'all'
}

export type SortingKey = 'date' | 'amount' | 'title'

export type SortDirection = 'asc' | 'desc'

export interface SortingState {
  key: SortingKey
  direction: SortDirection
}

export interface Toast {
  id: string
  message: string
  variant: 'success' | 'error' | 'info'
}
