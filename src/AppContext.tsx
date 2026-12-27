import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Currency, Transaction, Budget, FilterState, SortingState } from './types'
import { sampleTransactions } from './data/sampleData'
import { defaultBudgets } from './data/categories'
import { currencySymbol } from './utils/format'

const STORAGE_KEYS = {
  transactions: 'ledgerflow:transactions',
  budgets: 'ledgerflow:budgets',
  currency: 'ledgerflow:currency',
  theme: 'ledgerflow:theme',
  budgetsInitialized: 'ledgerflow:budgets-initialized',
}

interface AppContextValue {
  transactions: Transaction[]
  setTransactions: (next: Transaction[] | ((prev: Transaction[]) => Transaction[])) => void
  budgets: Budget[]
  setBudgets: (next: Budget[] | ((prev: Budget[]) => Budget[])) => void
  currency: Currency
  setCurrency: (c: Currency) => void
  theme: 'light' | 'dark'
  toggleTheme: () => void
  filter: FilterState
  setFilter: (next: FilterState | ((prev: FilterState) => FilterState)) => void
  sorting: SortingState
  setSorting: (next: SortingState | ((prev: SortingState) => SortingState)) => void
  resetAll: () => void
  loadSampleData: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignore quota errors */
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactionsState] = useState<Transaction[]>(() =>
    readStorage(STORAGE_KEYS.transactions, []),
  )
  const [budgets, setBudgetsState] = useState<Budget[]>(() => {
    if (localStorage.getItem(STORAGE_KEYS.budgetsInitialized) === 'true') {
      return readStorage(STORAGE_KEYS.budgets, [])
    }
    return []
  })
  const [currency, setCurrencyState] = useState<Currency>(() => {
    const v = readStorage(STORAGE_KEYS.currency, 'PKR')
    return (['PKR', 'USD', 'EUR', 'GBP'] as const).includes(v as Currency)
      ? (v as Currency)
      : 'PKR'
  })
  const [theme, setThemeState] = useState<'light' | 'dark'>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.theme)
    if (stored === 'light' || stored === 'dark') return stored
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  const [filter, setFilterState] = useState<FilterState>({
    search: '',
    category: 'all',
    type: 'all',
    month: 'all',
  })
  const [sorting, setSortingState] = useState<SortingState>({
    key: 'date',
    direction: 'desc',
  })

  const setTransactions = (next: Transaction[] | ((prev: Transaction[]) => Transaction[])) => {
    setTransactionsState((prev) => {
      const value = typeof next === 'function' ? (next as (p: Transaction[]) => Transaction[])(prev) : next
      writeStorage(STORAGE_KEYS.transactions, value)
      return value
    })
  }

  const setBudgets = (next: Budget[] | ((prev: Budget[]) => Budget[])) => {
    setBudgetsState((prev) => {
      const value = typeof next === 'function' ? (next as (p: Budget[]) => Budget[])(prev) : next
      writeStorage(STORAGE_KEYS.budgets, value)
      writeStorage(STORAGE_KEYS.budgetsInitialized, true)
      return value
    })
  }

  const setCurrency = (c: Currency) => {
    setCurrencyState(c)
    writeStorage(STORAGE_KEYS.currency, c)
  }

  const toggleTheme = () => {
    setThemeState((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark'
      writeStorage(STORAGE_KEYS.theme, next)
      return next
    })
  }

  const setFilter = (next: FilterState | ((prev: FilterState) => FilterState)) => {
    setFilterState((prev) => (typeof next === 'function' ? (next as (p: FilterState) => FilterState)(prev) : next))
  }

  const setSorting = (next: SortingState | ((prev: SortingState) => SortingState)) => {
    setSortingState((prev) => (typeof next === 'function' ? (next as (p: SortingState) => SortingState)(prev) : next))
  }

  const resetAll = () => {
    setTransactions([])
    setBudgets([])
    localStorage.removeItem(STORAGE_KEYS.budgetsInitialized)
    setFilter({ search: '', category: 'all', type: 'all', month: 'all' })
    setSorting({ key: 'date', direction: 'desc' })
  }

  const loadSampleData = () => {
    setTransactions(sampleTransactions)
    setBudgets(defaultBudgets as Budget[])
  }

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') root.classList.add('dark')
    else root.classList.remove('dark')
  }, [theme])

  // Ensure currency symbol helper available
  void currencySymbol

  const value = useMemo<AppContextValue>(
    () => ({
      transactions,
      setTransactions,
      budgets,
      setBudgets,
      currency,
      setCurrency,
      theme,
      toggleTheme,
      filter,
      setFilter,
      sorting,
      setSorting,
      resetAll,
      loadSampleData,
    }),
    [transactions, budgets, currency, theme, filter, sorting],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
