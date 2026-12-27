import { useMemo } from 'react'
import { motion, cubicBezier } from 'framer-motion'
import { TrendingUp, TrendingDown, Wallet, PiggyBank, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { useApp } from '../AppContext'
import { formatCurrency, formatPercentSigned } from '../utils/format'

export function StatsCards() {
  const { transactions, currency } = useApp()

  const now = new Date()
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const previousMonth = `${prevMonthDate.getFullYear()}-${String(prevMonthDate.getMonth() + 1).padStart(2, '0')}`

  const current = transactions.filter((t) => t.date.startsWith(currentMonth))
  const previous = transactions.filter((t) => t.date.startsWith(previousMonth))

  const totalIncome = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const totalExpense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const balance = totalIncome - totalExpense

  const monthlySpending = current.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const monthlyIncome = current.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const prevMonthlySpending = previous.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)

  const spendingChange = prevMonthlySpending > 0
    ? (monthlySpending - prevMonthlySpending) / prevMonthlySpending
    : 0

  const savingsRate = monthlyIncome > 0 ? (monthlyIncome - monthlySpending) / monthlyIncome : 0
  const prevSavingsRate = previous.length
    ? (previous.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0) -
        previous.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)) /
      Math.max(1, previous.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0))
    : 0

  const cards = useMemo(
    () => [
      {
        label: 'Total Balance',
        rawValue: balance,
        formatted: formatCurrency(balance, currency),
        icon: Wallet,
        color: 'text-accent-700',
        bg: 'bg-accent-50',
        darkBg: 'dark:bg-accent-500/10',
        change: null,
      },
      {
        label: 'Monthly Spending',
        rawValue: monthlySpending,
        formatted: formatCurrency(monthlySpending, currency),
        icon: TrendingDown,
        color: 'text-error-600',
        bg: 'bg-error-50',
        darkBg: 'dark:bg-error-500/10',
        change: formatPercentSigned(spendingChange),
        changePositive: spendingChange <= 0,
      },
      {
        label: 'Total Income',
        rawValue: totalIncome,
        formatted: formatCurrency(totalIncome, currency),
        icon: TrendingUp,
        color: 'text-success-600',
        bg: 'bg-success-50',
        darkBg: 'dark:bg-success-500/10',
        change: null,
      },
      {
        label: 'Savings Rate',
        rawValue: Math.round(savingsRate * 100),
        formatted: `${Math.round(savingsRate * 100)}%`,
        icon: PiggyBank,
        color: 'text-warning-600',
        bg: 'bg-warning-50',
        darkBg: 'dark:bg-warning-500/10',
        change: formatPercentSigned(savingsRate - prevSavingsRate),
        changePositive: savingsRate >= prevSavingsRate,
      },
    ],
    [balance, currency, monthlySpending, totalIncome, savingsRate, spendingChange, prevSavingsRate],
  )

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card, i) => {
        const Icon = card.icon
        return (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.035, duration: 0.28, ease: cubicBezier(0.22, 1, 0.36, 1) }}
            className="card p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-text-tertiary mb-1.5">{card.label}</p>
                <p className="mt-1.5 font-mono text-xl font-bold tracking-tight tabular-nums text-text-primary">{card.formatted}</p>
                {card.change && (
                  <div className={`mt-2 inline-flex items-center gap-1 text-sm font-bold tabular-nums ${card.changePositive ? 'text-success-900 dark:text-success-600' : 'text-error-900 dark:text-error-600'}`}>
                    <span className="sr-only">{card.changePositive ? 'increased' : 'decreased'}</span>
                    {card.changePositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                    {card.change} vs last month
                  </div>
                )}
              </div>
              <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${card.bg} ${card.darkBg}`}>
                <Icon size={18} className={card.color} />
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
