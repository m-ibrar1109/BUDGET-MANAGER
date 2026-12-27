import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Moon, Sun, Wallet, Sparkles, Globe } from 'lucide-react'
import { useApp } from '../AppContext'
import type { Currency } from '../types'

export function Header() {
  const { theme, toggleTheme, currency, setCurrency } = useApp()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40">
      <div className="glass-panel mx-4 mt-4 flex items-center justify-between rounded-2xl px-4 py-3 md:mx-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sapphire-500 text-white shadow-md">
            <Wallet size={20} />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-sm font-bold tracking-tight text-text-primary">LedgerFlow</h1>
            <p className="text-xs text-text-tertiary">Smart Expense Tracker</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Currency switcher */}
          <div className="relative">
            <button
              onClick={() => setOpen((v) => !v)}
              className="btn btn-ghost btn-sm gap-1.5"
              aria-label="Currency selector"
            >
              <Globe size={14} />
              <span className="font-mono text-xs font-bold">{currency}</span>
            </button>
            <AnimatePresence>
              {open && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="absolute right-0 top-full mt-2 w-32 overflow-hidden rounded-xl card p-1 shadow-xl"
                >
                  {(['PKR', 'USD', 'EUR', 'GBP'] as Currency[]).map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        setCurrency(c)
                        setOpen(false)
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition ${
                        currency === c
                          ? 'bg-sapphire-500/10 text-sapphire-600'
                          : 'text-text-secondary hover:bg-surface-soft hover:text-text-primary'
                      }`}
                    >
                      <span>{c}</span>
                      {currency === c && <Sparkles size={12} />}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={toggleTheme}
            className="btn btn-ghost btn-sm"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>
      </div>
    </header>
  )
}
