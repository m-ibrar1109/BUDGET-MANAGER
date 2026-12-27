import { useState } from 'react'
import { AnimatePresence, motion, cubicBezier } from 'framer-motion'
import { Moon, Sun, Wallet, Globe } from 'lucide-react'
import { useApp } from '../AppContext'
import type { Currency } from '../types'

export function Header() {
  const { theme, toggleTheme, currency, setCurrency } = useApp()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40">
      <div className="glass-panel mx-4 mt-4 flex items-center justify-between rounded-2xl px-4 py-3 md:mx-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-500 text-white">
            <Wallet size={20} />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-base font-semibold tracking-tight text-text-primary">LedgerFlow</h1>
            <p className="text-xs text-text-tertiary">Expense Tracker</p>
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
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.18, ease: cubicBezier(0.22, 1, 0.36, 1) }}
                  className="absolute right-0 top-full mt-2 w-32 overflow-hidden rounded-xl card p-1"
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
                          ? 'bg-accent-50 text-neutral-900'
                          : 'text-text-secondary hover:bg-surface-soft hover:text-text-primary'
                      }`}
                    >
                      <span>{c}</span>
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
