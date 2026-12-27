import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Legend } from 'recharts'
import { useApp } from '../AppContext'
import { categories } from '../data/categories'
import { monthLabel, currentMonthKey, previousMonth, lastNMonths } from '../utils/format'

export function ChartsPanel() {
  const { transactions, currency } = useApp()

  const currentMonth = currentMonthKey()
  const months = lastNMonths(currentMonth, 6)

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {}
    transactions
      .filter((t) => t.type === 'expense' && t.date.startsWith(currentMonth))
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount
      })
    return categories
      .filter((c) => c.id !== 'freelance' && (map[c.id] || 0) > 0)
      .map((c) => ({ name: c.name, value: map[c.id] || 0, color: c.color }))
      .sort((a, b) => b.value - a.value)
  }, [transactions, currentMonth])

  const cashflowData = useMemo(() => {
    return months.map((m) => {
      const txs = transactions.filter((t) => t.date.startsWith(m))
      return {
        month: monthLabel(m).split(' ')[0].slice(0, 3),
        income: txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
        expense: txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
      }
    })
  }, [transactions, months])

  const totalExpense = categoryData.reduce((s, c) => s + c.value, 0)

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }} className="card p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-text-primary">Spending by Category</h2>
            <p className="text-xs text-text-tertiary">{monthLabel(currentMonth)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-text-tertiary">Total</p>
            <p className="font-mono text-sm font-bold tabular-nums text-text-primary">
              {totalExpense.toLocaleString()}
            </p>
          </div>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={3}
                dataKey="value"
                stroke="none"
              >
                {categoryData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: 'var(--card-bg)',
                  border: '1px solid var(--card-border)',
                  borderRadius: 12,
                  fontSize: 12,
                  fontFamily: 'var(--font-sans)',
                }}
                formatter={(value: any) => [`${Number(value).toLocaleString()} ${currency}`, '']}
              />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                wrapperStyle={{ fontSize: 12, fontFamily: 'var(--font-sans)', paddingTop: 8 }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.06 }} className="card p-5">
        <div className="mb-3">
          <h2 className="text-sm font-bold text-text-primary">Cashflow Trend</h2>
          <p className="text-xs text-text-tertiary">Income vs Expenses · last 6 months</p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={cashflowData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--chart-axis)', fontSize: 12, fontFamily: 'var(--font-sans)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 12, fontFamily: 'var(--font-sans)' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  background: 'var(--card-bg)',
                  border: '1px solid var(--card-border)',
                  borderRadius: 12,
                  fontSize: 12,
                  fontFamily: 'var(--font-sans)',
                }}
                formatter={(value: any) => [Number(value).toLocaleString(), '']}
              />
              <Legend wrapperStyle={{ fontSize: 12, fontFamily: 'var(--font-sans)' }} />
              <Area type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} fill="url(#incomeGrad)" name="Income" />
              <Area type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} fill="url(#expenseGrad)" name="Expense" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  )
}

void previousMonth
