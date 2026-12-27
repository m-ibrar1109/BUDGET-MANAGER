import { useState } from 'react'
import { AnimatePresence, motion, cubicBezier } from 'framer-motion'
import { Database, Plus } from 'lucide-react'
import { AppProvider, useApp } from './AppContext'
import { Header } from './components/Header'
import { StatsCards } from './components/StatsCards'
import { AddTransactionForm } from './components/AddTransactionForm'
import { ChartsPanel } from './components/ChartsPanel'
import { BudgetPanel } from './components/BudgetPanel'
import { TransactionList } from './components/TransactionList'
import './index.css'

const TABS = ['overview', 'transactions', 'budget'] as const

const tabTransition = {
  duration: 0.22,
  ease: cubicBezier(0.22, 1, 0.36, 1),
}

function Dashboard() {
  const { transactions, loadSampleData, resetAll } = useApp()
  const [tab, setTab] = useState<(typeof TABS)[number]>('overview')
  const [toast, setToast] = useState<{ message: string } | null>(null)

  const showToast = (message: string) => {
    setToast({ message })
    setTimeout(() => setToast(null), 2500)
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-12 pt-4 md:px-6">
        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: cubicBezier(0.22, 1, 0.36, 1) }}
          className="mb-5 overflow-hidden rounded-3xl card p-6 md:p-8"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-neutral-900 dark:bg-accent-500/10 dark:text-accent-400">
                Smart Expense Tracker
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-balance text-text-primary md:text-3xl">
                Take control of your money.
              </h1>
              <p className="mt-2 max-w-prose text-sm text-text-secondary">
                Track income and expenses, auto-categorize as you type, visualize spending, and stay within budget — all in your browser.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={loadSampleData}
                className="btn btn-soft"
              >
                <Database size={14} /> Load Sample Data
              </button>
              {transactions.length > 0 && (
                <button onClick={resetAll} className="btn btn-ghost">
                  <Plus size={14} className="rotate-45" /> Reset
                </button>
              )}
            </div>
          </div>
        </motion.section>

        <StatsCards />

        {/* Tabs */}
        <div className="mt-6 mb-4 flex items-center justify-between gap-3">
          <div className="relative segmented overflow-hidden rounded-[11px]">
            {TABS.map((t) => {
              const active = tab === t
              return (
                <button
                  key={t}
                  data-active={active}
                  onClick={() => setTab(t)}
                  className="relative z-10"
                >
                  {active && (
                    <AnimatePresence>
                      <motion.div
                        layoutId="tab-pill"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{
                          type: 'spring',
                          stiffness: 400,
                          damping: 32,
                        }}
                        className="absolute inset-1 rounded-[8px] bg-accent-500 z-0 pointer-events-none"
                      />
                    </AnimatePresence>
                  )}
                  <span className="relative z-10 {active ? 'text-white' : 'text-text-secondary'}">
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {tab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={tabTransition}
              className="space-y-4"
            >
              <AddTransactionForm onAdded={showToast} />
              <ChartsPanel />
            </motion.div>
          )}
          {tab === 'transactions' && (
            <motion.div
              key="transactions"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={tabTransition}
            >
              <TransactionList onDeleted={showToast} onSaved={showToast} />
            </motion.div>
          )}
          {tab === 'budget' && (
            <motion.div
              key="budget"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={tabTransition}
            >
              <BudgetPanel onSaved={showToast} />
            </motion.div>
          )}
        </AnimatePresence>

        {transactions.length === 0 && tab !== 'overview' && (
          <div className="mt-6 rounded-2xl border border-dashed border-card-border p-8 text-center text-sm text-text-tertiary">
            No data yet. Click “Load Sample Data” to explore.
          </div>
        )}
      </main>

      <footer className="mx-auto max-w-7xl px-4 pb-6 text-center text-xs text-text-tertiary md:px-6">
        LedgerFlow · 100% client-side · Data stored locally in your browser.
      </footer>

      {toast && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
            transition={{ duration: 0.22, ease: cubicBezier(0.22, 1, 0.36, 1) }}
            className="fixed top-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-text-primary px-4 py-3 text-xs font-medium text-white shadow-xl"
          >
            {toast.message}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  )
}

function App() {
  return (
    <AppProvider>
      <Dashboard />
    </AppProvider>
  )
}

export default App
