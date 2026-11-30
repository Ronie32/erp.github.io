import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency, toLocalDateString } from '../../utils/formatters';

function getStartOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function SalesExpenseChart({ sales, expenses }) {
  const [period, setPeriod] = useState('daily'); // daily | weekly | monthly

  const chartData = useMemo(() => {
    const now = new Date();

    if (period === 'daily') {
      const buckets = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        const key = toLocalDateString(d);
        const label = d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
        buckets.push({ key, label, sales: 0, expenses: 0 });
      }
      const map = Object.fromEntries(buckets.map((b) => [b.key, b]));
      sales.forEach((s) => {
        const k = toLocalDateString(s.date);
        if (map[k]) map[k].sales += Number(s.totalAmount || 0);
      });
      expenses.forEach((e) => {
        const k = toLocalDateString(e.date);
        if (map[k]) map[k].expenses += Number(e.amount || 0);
      });
      return buckets;
    }

    if (period === 'weekly') {
      const buckets = [];
      const currentWeekStart = getStartOfWeek(now);
      for (let i = 5; i >= 0; i--) {
        const start = new Date(currentWeekStart);
        start.setDate(currentWeekStart.getDate() - i * 7);
        const key = toLocalDateString(start);
        const label = `Wk of ${start.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}`;
        buckets.push({ key, label, sales: 0, expenses: 0 });
      }
      const map = Object.fromEntries(buckets.map((b) => [b.key, b]));
      sales.forEach((s) => {
        const wk = toLocalDateString(getStartOfWeek(new Date(s.date)));
        if (map[wk]) map[wk].sales += Number(s.totalAmount || 0);
      });
      expenses.forEach((e) => {
        const wk = toLocalDateString(getStartOfWeek(new Date(e.date)));
        if (map[wk]) map[wk].expenses += Number(e.amount || 0);
      });
      return buckets;
    }

    // monthly (last 6 months)
    const buckets = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-PH', { month: 'short', year: '2-digit' });
      buckets.push({ key, label, sales: 0, expenses: 0 });
    }
    const map = Object.fromEntries(buckets.map((b) => [b.key, b]));
    sales.forEach((s) => {
      const d = new Date(s.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (map[key]) map[key].sales += Number(s.totalAmount || 0);
    });
    expenses.forEach((e) => {
      const d = new Date(e.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (map[key]) map[key].expenses += Number(e.amount || 0);
    });
    return buckets;
  }, [sales, expenses, period]);

  return (
    <div className="rounded-2xl bg-white border border-[#A8BFA0]/50 p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base font-bold text-[#29352D]">Sales & Expenses Overview</h2>
          <p className="text-xs text-[#58685D]">
            Compare rice sales revenue against operating expenses
          </p>
        </div>
        <div className="inline-flex rounded-xl bg-[#FAF9F3] p-1 border border-[#A8BFA0]/50 self-start">
          {[
            { id: 'daily', label: 'Daily' },
            { id: 'weekly', label: 'Weekly' },
            { id: 'monthly', label: 'Monthly' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPeriod(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                period === tab.id
                  ? 'bg-[#245C3A] text-white shadow-xs'
                  : 'text-[#58685D] hover:text-[#29352D]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E9DCC5" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#58685D', fontSize: 12 }}
              axisLine={{ stroke: '#A8BFA0' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#58685D', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `₱${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
            />
            <Tooltip
              formatter={(value, name) => [formatCurrency(value), name]}
              contentStyle={{
                backgroundColor: '#FAF9F3',
                borderColor: '#A8BFA0',
                borderRadius: '12px',
                fontSize: '12px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
            <Bar dataKey="sales" name="Sales Revenue" fill="#245C3A" radius={[6, 6, 0, 0]} maxBarSize={36} />
            <Bar dataKey="expenses" name="Expenses" fill="#D6AE55" radius={[6, 6, 0, 0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
