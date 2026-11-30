import React, { useMemo, useState } from 'react';
import { BarChart3, DollarSign, TrendingDown, TrendingUp } from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { formatCurrency, formatDateTime, toLocalDateString } from '../../utils/formatters';
import { PageHeader, SearchInput, StatCard, StatusBadge } from '../../components/common/UIPrimitives';

export function AdminIncomeSummaryPage() {
  const { sales, expenses } = useERP();
  const [period, setPeriod] = useState('monthly'); // daily | weekly | monthly | all
  const [typeFilter, setTypeFilter] = useState('All');
  const [search, setSearch] = useState('');

  const periodCutoff = useMemo(() => {
    const now = new Date();
    if (period === 'daily') {
      return toLocalDateString(now);
    }
    if (period === 'weekly') {
      const d = new Date(now);
      d.setDate(now.getDate() - 6);
      return toLocalDateString(d);
    }
    if (period === 'monthly') {
      const d = new Date(now.getFullYear(), now.getMonth(), 1);
      return toLocalDateString(d);
    }
    return '';
  }, [period]);

  const inRange = (iso) => {
    if (!periodCutoff) return true;
    const day = toLocalDateString(iso);
    return day >= periodCutoff;
  };

  const scopedSales = useMemo(() => sales.filter((s) => inRange(s.date)), [sales, periodCutoff]);
  const scopedExpenses = useMemo(() => expenses.filter((e) => inRange(e.date)), [expenses, periodCutoff]);

  const totalIncome = scopedSales.reduce((sum, s) => sum + Number(s.totalAmount || 0), 0);
  const totalExpenses = scopedExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const netIncome = totalIncome - totalExpenses;
  const margin = totalIncome > 0 ? ((netIncome / totalIncome) * 100).toFixed(1) : '0.0';

  const expenseBreakdown = useMemo(() => {
    const map = {};
    scopedExpenses.forEach((e) => {
      map[e.category] = (map[e.category] || 0) + Number(e.amount || 0);
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [scopedExpenses]);

  const ledger = useMemo(() => {
    const combined = [
      ...scopedSales.map((s) => ({
        id: s.id,
        date: s.date,
        type: 'Income',
        category: s.category || 'Rice Sales',
        description: `${s.productName} (${s.quantity} ${s.unit === 'kilogram' ? 'kg' : 'bags'}) — ${s.customerName}`,
        amount: Number(s.totalAmount),
      })),
      ...scopedExpenses.map((e) => ({
        id: e.id,
        date: e.date,
        type: 'Expense',
        category: e.category,
        description: e.description,
        amount: Number(e.amount),
      })),
    ];

    const q = search.trim().toLowerCase();
    return combined
      .filter((row) => {
        if (typeFilter !== 'All' && row.type !== typeFilter) return false;
        if (q) {
          return (
            row.id.toLowerCase().includes(q) ||
            row.description.toLowerCase().includes(q) ||
            row.category.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [scopedSales, scopedExpenses, typeFilter, search]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Income Summary & Financial Ledger"
        subtitle="Generate daily, weekly, and monthly summaries of total income, expenses, and net profit."
        actions={
          <div className="inline-flex rounded-xl bg-white p-1 border border-[#A8BFA0]/70">
            {[
              { id: 'daily', label: 'Daily (Today)' },
              { id: 'weekly', label: 'Weekly (7 Days)' },
              { id: 'monthly', label: 'This Month' },
              { id: 'all', label: 'All Time' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPeriod(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  period === tab.id
                    ? 'bg-[#245C3A] text-white'
                    : 'text-[#58685D] hover:text-[#29352D]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Total Income (Sales)"
          value={formatCurrency(totalIncome)}
          subtitle={`${scopedSales.length} sales transactions`}
          icon={TrendingUp}
          tone="forest"
        />
        <StatCard
          title="Total Operating Expenses"
          value={formatCurrency(totalExpenses)}
          subtitle={`${scopedExpenses.length} expense entries`}
          icon={TrendingDown}
          tone="beige"
        />
        <StatCard
          title="Net Income"
          value={formatCurrency(netIncome)}
          subtitle={`Net Profit Margin: ${margin}%`}
          icon={DollarSign}
          tone={netIncome >= 0 ? 'sage' : 'warning'}
        />
      </div>

      {/* Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl bg-white border border-[#A8BFA0]/50 p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-[#245C3A]" />
            <h2 className="text-base font-bold text-[#29352D]">Expense Breakdown by Category</h2>
          </div>
          {expenseBreakdown.length === 0 ? (
            <p className="text-sm text-[#58685D] py-6 text-center">
              No expenses recorded for this period.
            </p>
          ) : (
            <div className="space-y-3">
              {expenseBreakdown.map(([cat, amt]) => {
                const pct = totalExpenses > 0 ? Math.round((amt / totalExpenses) * 100) : 0;
                return (
                  <div key={cat}>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span>{cat}</span>
                      <span>
                        {formatCurrency(amt)} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#FAF9F3] border border-[#E9DCC5] overflow-hidden">
                      <div
                        className="h-full bg-[#D6AE55] rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Combined Financial Transactions Table */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#A8BFA0]/50 p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-bold text-[#29352D]">Financial Transaction Ledger</h2>
            <div className="flex flex-wrap items-center gap-2">
              <SearchInput value={search} onChange={setSearch} placeholder="Search ledger..." />
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#A8BFA0]/80 bg-white text-xs font-semibold"
              >
                <option value="All">All Types</option>
                <option value="Income">Income Only</option>
                <option value="Expense">Expenses Only</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF9F3] border-b border-[#E9DCC5] text-xs uppercase tracking-wider text-[#58685D] sticky top-0">
                <tr>
                  <th className="py-2.5 px-3">Ref ID</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Category / Details</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FAF9F3]">
                {ledger.map((row) => (
                  <tr key={row.id} className="hover:bg-[#FAF9F3]/70">
                    <td className="py-2.5 px-3 font-semibold text-[#245C3A]">{row.id}</td>
                    <td className="py-2.5 px-3 text-xs text-[#58685D] whitespace-nowrap">
                      {formatDateTime(row.date)}
                    </td>
                    <td className="py-2.5 px-3">
                      <StatusBadge
                        label={row.type}
                        variant={row.type === 'Income' ? 'green' : 'amber'}
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <p className="font-medium text-xs text-[#29352D]">{row.description}</p>
                      <p className="text-[11px] text-[#58685D]">{row.category}</p>
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-bold whitespace-nowrap ${
                        row.type === 'Income' ? 'text-[#245C3A]' : 'text-amber-800'
                      }`}
                    >
                      {row.type === 'Income' ? '+' : '-'}
                      {formatCurrency(row.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
