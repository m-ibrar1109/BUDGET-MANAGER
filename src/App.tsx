import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Database, Sparkles, Plus } from 'lucide-react'
import { AppProvider, useApp } from './AppContext'
import { Header } from './components/Header'
import { StatsCards } from './components/StatsCards'
import { AddTransactionForm } from './components/AddTransactionForm'
import { ChartsPanel } from './components/ChartsPanel'
import { BudgetPanel } from './components/BudgetPanel'
import { TransactionList } from './components/TransactionList'
import './index.css'

function Dashboard() {
  const { transactions, loadSampleData, resetAll } = useApp()
  const [tab, setTab] = useState<'overview' | 'transactions' | 'budget'>('overview')

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-7xl px-4 pb-12 pt-4 md:px-6">
        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-5 overflow-hidden rounded-3xl card p-6 md:p-8"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-sapphire-50 px-3 py-1 text-xs font-semibold text-sapphire-600 dark:bg-sapphire-500/10 dark:text-sapphire-300">
                <Sparkles size={12} /> Smart Expense Tracker
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-text-primary md:text-3xl">
                Take control of your money.
              </h1>
              <p className="mt-2 text-sm text-text-secondary">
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
          <div className="segmented">
            {(['overview', 'transactions', 'budget'] as const).map((t) => (
              <button
                key={t}
                data-active={tab === t}
                onClick={() => setTab(t)}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {tab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              <AddTransactionForm />
              <ChartsPanel />
            </motion.div>
          )}
          {tab === 'transactions' && (
            <motion.div
              key="transactions"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <TransactionList />
            </motion.div>
          )}
          {tab === 'budget' && (
            <motion.div
              key="budget"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <BudgetPanel />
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
