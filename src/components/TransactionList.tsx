import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Pencil, Trash2, Search, Filter, Download, Upload, AlertTriangle, X } from 'lucide-react'
import { useApp } from '../AppContext'
import { categories } from '../data/categories'
import { categoryMap } from '../data/categories'
import { importCsv, toCsv } from '../utils/csv'
import { formatCurrency, formatDate } from '../utils/format'
import type { Transaction, TransactionType } from '../types'

export function TransactionList() {
  const { transactions, setTransactions, currency, filter, setFilter, sorting, setSorting } = useApp()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState<Partial<Transaction>>({})
  const [importErrors, setImportErrors] = useState<string[]>([])
  const [confirmClear, setConfirmClear] = useState(false)

  const filtered = useMemo(() => {
    let list = [...transactions]
    if (filter.search.trim()) {
      const q = filter.search.toLowerCase()
      list = list.filter((t) => t.title.toLowerCase().includes(q) || (t.note ?? '').toLowerCase().includes(q))
    }
    if (filter.category !== 'all') list = list.filter((t) => t.category === filter.category)
    if (filter.type !== 'all') list = list.filter((t) => t.type === filter.type)
    if (filter.month !== 'all') list = list.filter((t) => t.date.startsWith(filter.month))
    list.sort((a, b) => {
      let cmp = 0
      if (sorting.key === 'date') cmp = a.date.localeCompare(b.date)
      else if (sorting.key === 'amount') cmp = a.amount - b.amount
      else if (sorting.key === 'title') cmp = a.title.localeCompare(b.title)
      return sorting.direction === 'asc' ? cmp : -cmp
    })
    return list
  }, [transactions, filter, sorting])

  const months = useMemo(() => {
    const set = new Set(transactions.map((t) => t.date.slice(0, 7)))
    return ['all', ...Array.from(set).sort().reverse()]
  }, [transactions])

  const startEdit = (t: Transaction) => {
    setEditingId(t.id)
    setEditDraft({ ...t })
  }

  const saveEdit = () => {
    if (!editingId) return
    setTransactions((prev) =>
      prev.map((t) => (t.id === editingId ? { ...t, ...editDraft } as Transaction : t)),
    )
    setEditingId(null)
    setEditDraft({})
  }

  const deleteTx = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id))
  }

  const exportCsv = () => {
    const csv = toCsv(filtered)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ledgerflow-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const result = importCsv(String(reader.result ?? ''))
      if (result.errors.length) setImportErrors(result.errors)
      else setImportErrors([])
      if (result.transactions.length > 0) {
        setTransactions((prev) => [...result.transactions, ...prev])
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const clearAll = () => {
    setTransactions([])
    setConfirmClear(false)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="card p-5">
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-sm font-bold text-text-primary">Transactions</h2>
          <p className="text-xs text-text-tertiary">{filtered.length} of {transactions.length} shown</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={exportCsv} className="btn btn-ghost btn-sm" disabled={filtered.length === 0}>
            <Download size={13} /> Export CSV
          </button>
          <label className="btn btn-ghost btn-sm cursor-pointer">
            <Upload size={13} /> Import CSV
            <input type="file" accept=".csv,text/csv" onChange={handleImport} className="hidden" />
          </label>
          <button
            onClick={() => {
              if (transactions.length === 0) return
              setConfirmClear(true)
            }}
            className="btn btn-danger btn-sm"
            disabled={transactions.length === 0}
          >
            <Trash2 size={13} /> Clear All
          </button>
        </div>
      </div>

      {importErrors.length > 0 && (
        <div className="mb-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />
          <div>
            {importErrors.map((e, i) => (
              <p key={i}>{e}</p>
            ))}
          </div>
          <button onClick={() => setImportErrors([])} className="ml-auto text-rose-500">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            value={filter.search}
            onChange={(e) => setFilter((f) => ({ ...f, search: e.target.value }))}
            placeholder="Search title or note…"
            className="input pl-9"
          />
        </div>
        <select
          value={filter.category}
          onChange={(e) => setFilter((f) => ({ ...f, category: e.target.value }))}
          className="input select"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select
          value={filter.type}
          onChange={(e) => setFilter((f) => ({ ...f, type: e.target.value as 'all' | TransactionType }))}
          className="input select"
        >
          <option value="all">All types</option>
          <option value="expense">Expenses</option>
          <option value="income">Income</option>
        </select>
        <select
          value={filter.month}
          onChange={(e) => setFilter((f) => ({ ...f, month: e.target.value }))}
          className="input select"
        >
          {months.map((m) => (
            <option key={m} value={m}>{m === 'all' ? 'All months' : m}</option>
          ))}
        </select>
      </div>

      {/* Sort */}
      <div className="mb-3 flex items-center gap-2">
        <Filter size={13} className="text-text-tertiary" />
        <span className="text-xs text-text-tertiary">Sort by</span>
        {(['date', 'amount', 'title'] as const).map((k) => (
          <button
            key={k}
            onClick={() =>
              setSorting((s) => ({
                key: k,
                direction: s.key === k && s.direction === 'desc' ? 'asc' : 'desc',
              }))
            }
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              sorting.key === k
                ? 'bg-sapphire-500/10 text-sapphire-600'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {k.charAt(0).toUpperCase() + k.slice(1)}
            {sorting.key === k ? (sorting.direction === 'asc' ? ' ↑' : ' ↓') : ''}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-card-border">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-surface-soft text-xs uppercase tracking-wide text-text-tertiary">
            <tr>
              <th className="px-3 py-2.5 text-left font-semibold">Title</th>
              <th className="px-3 py-2.5 text-left font-semibold">Category</th>
              <th className="px-3 py-2.5 text-left font-semibold">Type</th>
              <th className="px-3 py-2.5 text-left font-semibold">Date</th>
              <th className="px-3 py-2.5 text-right font-semibold">Amount</th>
              <th className="px-3 py-2.5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-10 text-center text-xs text-text-tertiary">
                  No transactions found.
                </td>
              </tr>
            )}
            {filtered.map((t) => {
              const cat = categoryMap[t.category]
              const isEditing = editingId === t.id
              return (
                <tr key={t.id} className="border-t border-card-border hover:bg-surface-soft/60">
                  <td className="px-3 py-2.5">
                    {isEditing ? (
                      <input
                        value={editDraft.title ?? ''}
                        onChange={(e) => setEditDraft((d) => ({ ...d, title: e.target.value }))}
                        className="input py-1 text-xs"
                      />
                    ) : (
                      <div>
                        <p className="font-medium text-text-primary">{t.title}</p>
                        {t.note && <p className="text-[11px] text-text-tertiary">{t.note}</p>}
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    {isEditing ? (
                      <select
                        value={editDraft.category ?? t.category}
                        onChange={(e) => setEditDraft((d) => ({ ...d, category: e.target.value }))}
                        className="input select py-1 text-xs"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
                        <span className="badge-dot" style={{ background: cat?.color ?? '#94a3b8' }} />
                        {cat?.name ?? t.category}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    {isEditing ? (
                      <select
                        value={editDraft.type ?? t.type}
                        onChange={(e) => setEditDraft((d) => ({ ...d, type: e.target.value as TransactionType }))}
                        className="input select py-1 text-xs"
                      >
                        <option value="expense">Expense</option>
                        <option value="income">Income</option>
                      </select>
                    ) : (
                      <span
                        className={`chip ${t.type === 'income' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}
                      >
                        {t.type}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-text-secondary">
                    {isEditing ? (
                      <input
                        type="date"
                        value={editDraft.date ?? t.date}
                        onChange={(e) => setEditDraft((d) => ({ ...d, date: e.target.value }))}
                        className="input py-1 text-xs"
                      />
                    ) : (
                      formatDate(t.date)
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-right font-semibold">
                    {isEditing ? (
                      <input
                        type="number"
                        step="0.01"
                        value={editDraft.amount ?? t.amount}
                        onChange={(e) => setEditDraft((d) => ({ ...d, amount: parseFloat(e.target.value) }))}
                        className="input py-1 text-xs text-right"
                      />
                    ) : (
                      <span className={t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}>
                        {t.type === 'income' ? '+' : '−'} {formatCurrency(t.amount, currency)}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <div className="inline-flex gap-1">
                      {isEditing ? (
                        <>
                          <button onClick={saveEdit} className="btn btn-primary btn-sm">Save</button>
                          <button onClick={() => { setEditingId(null); setEditDraft({}) }} className="btn btn-ghost btn-sm">Cancel</button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => startEdit(t)} className="btn btn-ghost btn-sm">
                            <Pencil size={12} />
                          </button>
                          <button onClick={() => deleteTx(t.id)} className="btn btn-ghost btn-sm text-rose-500">
                            <Trash2 size={12} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {confirmClear && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="card max-w-sm p-6"
            >
              <h3 className="text-base font-bold text-text-primary">Clear all data?</h3>
              <p className="mt-2 text-sm text-text-secondary">
                This will permanently remove all transactions and budgets. This action cannot be undone.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button onClick={() => setConfirmClear(false)} className="btn btn-ghost">Cancel</button>
                <button onClick={clearAll} className="btn btn-danger">Clear All</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
