import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, StickyNote, CalendarDays } from 'lucide-react'
import { useApp } from '../AppContext'
import { categories } from '../data/categories'
import { getSuggestedCategory } from '../utils/categorizer'
import type { TransactionType } from '../types'
import { todayISO } from '../utils/format'

export function AddTransactionForm({ onAdded }: { onAdded?: (message: string) => void } = {}) {
  const { setTransactions, currency } = useApp()

  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [type, setType] = useState<TransactionType>('expense')
  const [date, setDate] = useState(todayISO())
  const [category, setCategory] = useState(categories[0].id)
  const [note, setNote] = useState('')
  const [manualCategory, setManualCategory] = useState(false)
  const [suggestion, setSuggestion] = useState<{ category: string; confidence: number; matched: string | null } | null>(null)

  // Live auto-categorization
  useEffect(() => {
    if (manualCategory) return
    const res = getSuggestedCategory(title, note)
    setSuggestion(res)
    if (res.matched) {
      setCategory(res.category)
    }
  }, [title, note, manualCategory])

  const handleCategoryChange = (val: string) => {
    setCategory(val)
    setManualCategory(true)
  }

  const reset = () => {
    setTitle('')
    setAmount('')
    setType('expense')
    setDate(todayISO())
    setCategory(categories[0].id)
    setNote('')
    setManualCategory(false)
    setSuggestion(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const amt = parseFloat(amount)
    if (!title.trim() || !Number.isFinite(amt) || amt <= 0) return

    const tx = {
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: title.trim(),
      amount: amt,
      type,
      category,
      date,
      note: note.trim() || undefined,
    }
    setTransactions((prev) => [tx, ...prev])
    reset()
    onAdded?.(`${type === 'income' ? 'Income' : 'Expense'} added`)
  }

  const categoryObj = categories.find((c) => c.id === category)
  const showAutoPill = !manualCategory && !!suggestion?.matched

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="card p-5"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-text-primary">Quick Add</h2>
          <p className="text-xs text-text-tertiary">Add a transaction in seconds</p>
        </div>
        <div className="flex gap-1 rounded-xl bg-surface-sunken p-1">
          {(['expense', 'income'] as TransactionType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                type === t
                  ? t === 'expense'
                    ? 'bg-error-50 text-error-900 dark:text-error-600'
                    : 'bg-success-50 text-success-900 dark:text-success-600'
                  : 'text-text-secondary hover:text-text-primary hover:bg-surface-soft/60'
              }`}
            >
              {t === 'expense' ? 'Expense' : 'Income'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-text-tertiary">Title / Description</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={type === 'expense' ? 'e.g. Uber ride to campus' : 'e.g. Freelance payment received'}
            className="input"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-text-tertiary">Amount ({currency})</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="input font-mono tabular-nums"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-text-tertiary">Date</label>
          <div className="relative">
            <CalendarDays size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input pl-9"
              required
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-medium text-text-tertiary">Category</label>
            <AnimatePresence>
              {showAutoPill && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="chip chip-auto"
                >
                  Auto-detected
                </motion.span>
              )}
              {manualCategory && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="chip chip-manual"
                >
                  Manual
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <select
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="input select"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {showAutoPill && suggestion?.matched && (
            <p className="mt-1.5 text-xs text-text-tertiary">
              Matched “{suggestion.matched}” → {categoryObj?.name}
            </p>
          )}
        </div>

        <div className="md:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-text-tertiary">
            <StickyNote size={12} className="inline mr-1" />
            Note (optional)
          </label>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a short note…"
            className="input"
          />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-end gap-2">
        <motion.button
          type="submit"
          whileTap={{ scale: 0.96 }}
          whileHover={{ scale: 1.02 }}
          className="btn btn-primary"
        >
          <Plus size={15} />
          Add {type === 'expense' ? 'Expense' : 'Income'}
        </motion.button>
      </div>
    </motion.form>
  )
}
