import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Target, Pencil, Plus, X, AlertTriangle } from 'lucide-react'
import { useApp } from '../AppContext'
import { categories } from '../data/categories'
import { formatCurrency } from '../utils/format'

export function BudgetPanel() {
  const { transactions, budgets, setBudgets, currency } = useApp()
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState<number>(0)
  const [showAdd, setShowAdd] = useState(false)
  const [newCat, setNewCat] = useState<string>(categories[0].id)
  const [newLimit, setNewLimit] = useState('')

  const currentMonth = new Date().toISOString().slice(0, 7)

  const spentByCategory = useMemo(() => {
    const map: Record<string, number> = {}
    transactions
      .filter((t) => t.type === 'expense' && t.date.startsWith(currentMonth))
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount
      })
    return map
  }, [transactions, currentMonth])

  const overallBudget = budgets.find((b) => b.category === null)
  const totalSpent = Object.values(spentByCategory).reduce((s, v) => s + v, 0)

  const categoryBudgets = budgets.filter((b) => b.category !== null)

  const colorForPercent = (pct: number) => {
    if (pct >= 1) return 'bg-rose-500'
    if (pct >= 0.8) return 'bg-amber-500'
    return 'bg-emerald-500'
  }

  const textColorForPercent = (pct: number) => {
    if (pct >= 1) return 'text-rose-600'
    if (pct >= 0.8) return 'text-amber-600'
    return 'text-emerald-600'
  }

  const startEdit = (b: { id: string; limit: number }) => {
    setEditing(b.id)
    setDraft(b.limit)
  }

  const saveEdit = (id: string) => {
    setBudgets((prev) => prev.map((b) => (b.id === id ? { ...b, limit: draft } : b)))
    setEditing(null)
  }

  const addBudget = () => {
    const limit = parseFloat(newLimit)
    if (!Number.isFinite(limit) || limit <= 0) return
    const exists = budgets.some((b) => b.category === newCat)
    if (exists) return
    setBudgets((prev) => [...prev, { id: `budget-${newCat}-${Date.now()}`, category: newCat, limit, period: 'monthly' }])
    setNewLimit('')
    setShowAdd(false)
  }

  const removeBudget = (id: string) => {
    setBudgets((prev) => prev.filter((b) => b.id !== id))
  }

  const overallPct = overallBudget ? totalSpent / overallBudget.limit : 0

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-text-primary">Monthly Budget</h2>
          <p className="text-xs text-text-tertiary">{new Date().toLocaleString('en-PK', { month: 'long', year: 'numeric' })}</p>
        </div>
        <button onClick={() => setShowAdd((v) => !v)} className="btn btn-soft btn-sm">
          <Plus size={13} /> Add Category Budget
        </button>
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 overflow-hidden rounded-xl border border-card-border bg-surface-soft p-3"
          >
            <div className="flex flex-col gap-2 sm:flex-row">
              <select value={newCat} onChange={(e) => setNewCat(e.target.value)} className="input select flex-1">
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Limit"
                value={newLimit}
                onChange={(e) => setNewLimit(e.target.value)}
                className="input sm:w-32"
              />
              <button onClick={addBudget} className="btn btn-primary btn-sm">Add</button>
              <button onClick={() => setShowAdd(false)} className="btn btn-ghost btn-sm">
                <X size={13} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overall budget */}
      {overallBudget && (
        <div className="mb-5 rounded-2xl border border-card-border bg-surface-soft p-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target size={15} className="text-sapphire-500" />
              <span className="text-sm font-semibold text-text-primary">Total Monthly Budget</span>
            </div>
            <div className="flex items-center gap-2">
              {editing === overallBudget.id ? (
                <>
                  <input
                    type="number"
                    value={draft}
                    onChange={(e) => setDraft(parseFloat(e.target.value) || 0)}
                    className="input w-28 py-1 text-xs"
                  />
                  <button onClick={() => saveEdit(overallBudget.id)} className="btn btn-primary btn-sm">Save</button>
                </>
              ) : (
                <>
                  <span className="text-xs text-text-tertiary">
                    {formatCurrency(totalSpent, currency)} / {formatCurrency(overallBudget.limit, currency)}
                  </span>
                  <button onClick={() => startEdit(overallBudget)} className="btn btn-ghost btn-sm">
                    <Pencil size={12} />
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="progress-track">
            <motion.div
              className={`progress-fill ${colorForPercent(overallPct)}`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: Math.min(1, overallPct) }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className={`font-semibold ${textColorForPercent(overallPct)}`}>
              {Math.round(overallPct * 100)}% used
            </span>
            <span className="text-text-tertiary">
              Remaining: {formatCurrency(Math.max(0, overallBudget.limit - totalSpent), currency)}
            </span>
          </div>
          {overallPct >= 0.8 && (
            <div className={`mt-3 flex items-center gap-2 rounded-xl p-2.5 text-xs font-medium ${
              overallPct >= 1
                ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300'
                : 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'
            }`}>
              <AlertTriangle size={13} />
              {overallPct >= 1 ? 'You have exceeded your monthly budget.' : 'You are approaching your monthly budget limit.'}
            </div>
          )}
        </div>
      )}

      {/* Category budgets */}
      <div className="space-y-3">
        {categoryBudgets.length === 0 && (
          <p className="text-xs text-text-tertiary">No category budgets yet. Add one above.</p>
        )}
        {categoryBudgets.map((b) => {
          const cat = categories.find((c) => c.id === b.category)
          const spent = spentByCategory[b.category ?? ''] || 0
          const pct = b.limit > 0 ? spent / b.limit : 0
          return (
            <div key={b.id} className="rounded-xl border border-card-border bg-surface-soft p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="badge-dot" style={{ background: cat?.color ?? '#94a3b8' }} />
                  <span className="text-xs font-semibold text-text-primary">{cat?.name ?? b.category}</span>
                </div>
                <div className="flex items-center gap-2">
                  {editing === b.id ? (
                    <>
                      <input
                        type="number"
                        value={draft}
                        onChange={(e) => setDraft(parseFloat(e.target.value) || 0)}
                        className="input w-24 py-1 text-xs"
                      />
                      <button onClick={() => saveEdit(b.id)} className="btn btn-primary btn-sm">Save</button>
                    </>
                  ) : (
                    <>
                      <span className="text-[11px] text-text-tertiary">
                        {formatCurrency(spent, currency)} / {formatCurrency(b.limit, currency)}
                      </span>
                      <button onClick={() => startEdit(b)} className="btn btn-ghost btn-sm">
                        <Pencil size={11} />
                      </button>
                      <button onClick={() => removeBudget(b.id)} className="btn btn-ghost btn-sm text-rose-500">
                        <X size={11} />
                      </button>
                    </>
                  )}
                </div>
              </div>
              <div className="progress-track">
                <motion.div
                  className={`progress-fill ${colorForPercent(pct)}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: Math.min(1, pct) }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px]">
                <span className={`font-semibold ${textColorForPercent(pct)}`}>{Math.round(pct * 100)}%</span>
                {pct >= 0.8 && (
                  <span className={pct >= 1 ? 'text-rose-600' : 'text-amber-600'}>
                    {pct >= 1 ? 'Over limit' : 'Near limit'}
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}
