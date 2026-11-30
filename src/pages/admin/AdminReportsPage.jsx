import React, { useMemo, useState } from 'react';
import { FileDown, Printer } from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  getStockStatus,
  toLocalDateString,
} from '../../utils/formatters';
import { PageHeader, StatusBadge } from '../../components/common/UIPrimitives';
import { Logo } from '../../components/common/Logo';

const REPORT_TYPES = [
  { id: 'daily-sales', label: 'Daily Sales Report' },
  { id: 'monthly-sales', label: 'Monthly Sales Report' },
  { id: 'expense', label: 'Expense Report' },
  { id: 'income-summary', label: 'Income Summary' },
  { id: 'inventory', label: 'Inventory Report' },
  { id: 'stock-movement', label: 'Stock Movement Report' },
];

export function AdminReportsPage({ initialTab = 'daily-sales' }) {
  const { products, sales, expenses, movements, settings, notify } = useERP();
  const [activeReport, setActiveReport] = useState(initialTab);
  const [selectedDay, setSelectedDay] = useState(toLocalDateString());
  const [selectedMonth, setSelectedMonth] = useState(toLocalDateString().slice(0, 7));

  const dailySales = useMemo(
    () => sales.filter((s) => toLocalDateString(s.date) === selectedDay),
    [sales, selectedDay]
  );

  const monthlySales = useMemo(
    () => sales.filter((s) => toLocalDateString(s.date).slice(0, 7) === selectedMonth),
    [sales, selectedMonth]
  );

  const monthlyExpenses = useMemo(
    () => expenses.filter((e) => toLocalDateString(e.date).slice(0, 7) === selectedMonth),
    [expenses, selectedMonth]
  );

  const handlePrint = () => {
    window.print();
  };

  const handleSimulatedPdf = () => {
    const title = REPORT_TYPES.find((r) => r.id === activeReport)?.label || 'ERP Report';
    const summaryText = [
      `ARCR RICE STORE – ${title.toUpperCase()}`,
      `Generated: ${new Date().toLocaleString('en-PH')}`,
      `Store: ${settings.storeName} | ${settings.address}`,
      '------------------------------------------------------------',
      `Total Sales Records: ${sales.length} (${formatCurrency(sales.reduce((s, r) => s + r.totalAmount, 0))})`,
      `Total Expense Records: ${expenses.length} (${formatCurrency(expenses.reduce((s, r) => s + r.amount, 0))})`,
      `Active Rice Varieties: ${products.length}`,
      `Stock Movements Logged: ${movements.length}`,
      '------------------------------------------------------------',
      'Simulated PDF export for academic ERP demonstration.',
    ].join('\n');

    const blob = new Blob([summaryText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ARCR-${activeReport}-${toLocalDateString()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Simulated PDF export generated for ${title} (use Print -> Save as PDF for full layout).`);
  };

  return (
    <div className="space-y-6">
      <div className="no-print">
        <PageHeader
          title="Financial & Inventory Reports"
          subtitle="Generate print-ready operational reports and simulated PDF exports."
          actions={
            <>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm font-semibold text-[#245C3A] hover:bg-[#E9DCC5]/40"
              >
                <Printer className="w-4 h-4" />
                Print Report
              </button>
              <button
                type="button"
                onClick={handleSimulatedPdf}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#245C3A] text-white text-sm font-semibold hover:bg-[#1C492E]"
              >
                <FileDown className="w-4 h-4" />
                Export PDF (Simulated)
              </button>
            </>
          }
        />

        {/* Report Selector Tabs */}
        <div className="flex flex-wrap gap-2 mb-4">
          {REPORT_TYPES.map((rep) => (
            <button
              key={rep.id}
              type="button"
              onClick={() => setActiveReport(rep.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                activeReport === rep.id
                  ? 'bg-[#245C3A] text-white border-[#245C3A]'
                  : 'bg-white text-[#29352D] border-[#A8BFA0]/60 hover:bg-[#E9DCC5]/40'
              }`}
            >
              {rep.label}
            </button>
          ))}
        </div>

        {(activeReport === 'daily-sales' ||
          activeReport === 'monthly-sales' ||
          activeReport === 'expense' ||
          activeReport === 'income-summary') && (
          <div className="rounded-2xl bg-white border border-[#A8BFA0]/50 p-4 flex flex-wrap items-center gap-4">
            {activeReport === 'daily-sales' ? (
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-[#58685D]">Select Date:</label>
                <input
                  type="date"
                  value={selectedDay}
                  onChange={(e) => setSelectedDay(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-[#A8BFA0] text-sm"
                />
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-[#58685D]">Select Month:</label>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-[#A8BFA0] text-sm"
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Printable Report Sheet */}
      <div className="print-card rounded-2xl bg-white border border-[#A8BFA0]/60 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E9DCC5]">
          <Logo size="md" showTagline />
          <div className="sm:text-right">
            <h2 className="text-lg font-bold text-[#245C3A]">
              {REPORT_TYPES.find((r) => r.id === activeReport)?.label}
            </h2>
            <p className="text-xs text-[#58685D]">
              Generated: {new Date().toLocaleDateString('en-PH', { dateStyle: 'long' })} • {settings.address}
            </p>
          </div>
        </div>

        {activeReport === 'daily-sales' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-[#FAF9F3] p-4 rounded-xl border border-[#E9DCC5]">
              <span className="text-sm font-medium">
                Report Date: <strong>{formatDate(selectedDay)}</strong> ({dailySales.length} transactions)
              </span>
              <span className="text-lg font-bold text-[#245C3A]">
                {formatCurrency(dailySales.reduce((s, r) => s + r.totalAmount, 0))}
              </span>
            </div>
            <table className="w-full text-sm text-left">
              <thead className="border-b border-[#E9DCC5] text-xs uppercase text-[#58685D]">
                <tr>
                  <th className="py-2 pr-3">Sale ID</th>
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 pr-3">Qty</th>
                  <th className="py-2 pr-3">Customer</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FAF9F3]">
                {dailySales.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-6 text-center text-[#58685D]">
                      No sales recorded on {formatDate(selectedDay)}.
                    </td>
                  </tr>
                ) : (
                  dailySales.map((s) => (
                    <tr key={s.id}>
                      <td className="py-2.5 pr-3 font-semibold">{s.id}</td>
                      <td className="py-2.5 pr-3">{s.productName}</td>
                      <td className="py-2.5 pr-3">
                        {s.quantity} {s.unit === 'kilogram' ? 'kg' : 'bag(s)'}
                      </td>
                      <td className="py-2.5 pr-3">{s.customerName}</td>
                      <td className="py-2.5 text-right font-bold">{formatCurrency(s.totalAmount)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeReport === 'monthly-sales' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-[#FAF9F3] p-4 rounded-xl border border-[#E9DCC5]">
              <span className="text-sm font-medium">
                Month: <strong>{selectedMonth}</strong> ({monthlySales.length} sales)
              </span>
              <span className="text-lg font-bold text-[#245C3A]">
                {formatCurrency(monthlySales.reduce((s, r) => s + r.totalAmount, 0))}
              </span>
            </div>
            <table className="w-full text-sm text-left">
              <thead className="border-b border-[#E9DCC5] text-xs uppercase text-[#58685D]">
                <tr>
                  <th className="py-2 pr-3">Sale ID</th>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 pr-3">Qty</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FAF9F3]">
                {monthlySales.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-6 text-center text-[#58685D]">
                      No sales recorded for {selectedMonth}.
                    </td>
                  </tr>
                ) : (
                  monthlySales.map((s) => (
                    <tr key={s.id}>
                      <td className="py-2.5 pr-3 font-semibold">{s.id}</td>
                      <td className="py-2.5 pr-3 text-xs">{formatDate(s.date)}</td>
                      <td className="py-2.5 pr-3">{s.productName}</td>
                      <td className="py-2.5 pr-3">
                        {s.quantity} {s.unit === 'kilogram' ? 'kg' : 'bag(s)'}
                      </td>
                      <td className="py-2.5 text-right font-bold">{formatCurrency(s.totalAmount)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeReport === 'expense' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-[#FAF9F3] p-4 rounded-xl border border-[#E9DCC5]">
              <span className="text-sm font-medium">
                Month: <strong>{selectedMonth}</strong> ({monthlyExpenses.length} expenses)
              </span>
              <span className="text-lg font-bold text-amber-800">
                {formatCurrency(monthlyExpenses.reduce((s, r) => s + r.amount, 0))}
              </span>
            </div>
            <table className="w-full text-sm text-left">
              <thead className="border-b border-[#E9DCC5] text-xs uppercase text-[#58685D]">
                <tr>
                  <th className="py-2 pr-3">Expense ID</th>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Description</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FAF9F3]">
                {monthlyExpenses.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-6 text-center text-[#58685D]">
                      No expenses recorded for {selectedMonth}.
                    </td>
                  </tr>
                ) : (
                  monthlyExpenses.map((e) => (
                    <tr key={e.id}>
                      <td className="py-2.5 pr-3 font-semibold">{e.id}</td>
                      <td className="py-2.5 pr-3 text-xs">{formatDate(e.date)}</td>
                      <td className="py-2.5 pr-3">{e.category}</td>
                      <td className="py-2.5 pr-3">{e.description}</td>
                      <td className="py-2.5 text-right font-bold">{formatCurrency(e.amount)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeReport === 'income-summary' && (
          <div className="space-y-4">
            {(() => {
              const inc = monthlySales.reduce((s, r) => s + r.totalAmount, 0);
              const exp = monthlyExpenses.reduce((s, r) => s + r.amount, 0);
              const net = inc - exp;
              return (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-[#E9F3EC] border border-[#A8BFA0]">
                    <p className="text-xs uppercase font-semibold text-[#58685D]">Monthly Sales Income</p>
                    <p className="text-xl font-bold text-[#245C3A] mt-1">{formatCurrency(inc)}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#E9DCC5]/55 border border-[#D6AE55]/50">
                    <p className="text-xs uppercase font-semibold text-[#58685D]">Monthly Expenses</p>
                    <p className="text-xl font-bold text-[#29352D] mt-1">{formatCurrency(exp)}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#245C3A] text-white">
                    <p className="text-xs uppercase font-semibold text-[#E9DCC5]">Net Income ({selectedMonth})</p>
                    <p className="text-xl font-bold mt-1">{formatCurrency(net)}</p>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {activeReport === 'inventory' && (
          <div className="space-y-4">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-[#E9DCC5] text-xs uppercase text-[#58685D]">
                <tr>
                  <th className="py-2 pr-3">ID</th>
                  <th className="py-2 pr-3">Rice Variety</th>
                  <th className="py-2 pr-3">Unit</th>
                  <th className="py-2 pr-3">Buying</th>
                  <th className="py-2 pr-3">Selling</th>
                  <th className="py-2 pr-3">Available</th>
                  <th className="py-2 pr-3">Min Level</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FAF9F3]">
                {products.map((p) => {
                  const st = getStockStatus(p.availableQty, p.minStockLevel);
                  return (
                    <tr key={p.id}>
                      <td className="py-2.5 pr-3 font-semibold">{p.id}</td>
                      <td className="py-2.5 pr-3 font-medium">{p.name}</td>
                      <td className="py-2.5 pr-3">{p.unit}</td>
                      <td className="py-2.5 pr-3">{formatCurrency(p.buyingPrice)}</td>
                      <td className="py-2.5 pr-3">{formatCurrency(p.sellingPrice)}</td>
                      <td className="py-2.5 pr-3 font-bold">{p.availableQty}</td>
                      <td className="py-2.5 pr-3">{p.minStockLevel}</td>
                      <td className="py-2.5">
                        <StatusBadge
                          label={st.label}
                          variant={st.key === 'ok' ? 'green' : st.key === 'low' ? 'amber' : 'red'}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {activeReport === 'stock-movement' && (
          <div className="space-y-4">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-[#E9DCC5] text-xs uppercase text-[#58685D]">
                <tr>
                  <th className="py-2 pr-3">Movement ID</th>
                  <th className="py-2 pr-3">Date & Time</th>
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 pr-3">Type</th>
                  <th className="py-2 pr-3">Qty</th>
                  <th className="py-2 pr-3">Reference</th>
                  <th className="py-2">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FAF9F3]">
                {movements.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2.5 pr-3 font-semibold">{m.id}</td>
                    <td className="py-2.5 pr-3 text-xs">{formatDateTime(m.date)}</td>
                    <td className="py-2.5 pr-3 font-medium">{m.productName}</td>
                    <td className="py-2.5 pr-3">
                      <StatusBadge
                        label={m.type}
                        variant={m.type === 'Stock In' ? 'green' : 'amber'}
                      />
                    </td>
                    <td className="py-2.5 pr-3 font-bold">
                      {m.type === 'Stock In' ? '+' : '-'}
                      {m.quantity} {m.unit === 'kilogram' ? 'kg' : 'bag(s)'}
                    </td>
                    <td className="py-2.5 pr-3 text-xs">{m.reference}</td>
                    <td className="py-2.5 text-xs text-[#58685D]">{m.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
