import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownCircle,
  Boxes,
  Plus,
  Receipt,
  TrendingUp,
} from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import {
  formatCurrency,
  formatDateTime,
  formatNumber,
  getStockStatus,
  toLocalDateString,
} from '../../utils/formatters';
import { PageHeader, StatCard, StatusBadge } from '../../components/common/UIPrimitives';

export function StaffDashboard() {
  const { products, sales, movements, lowStockProducts } = useERP();
  const navigate = useNavigate();

  const todayStr = toLocalDateString();
  const todayStats = useMemo(() => {
    const todaySales = sales.filter((s) => toLocalDateString(s.date) === todayStr);
    const totalAmount = todaySales.reduce((sum, s) => sum + Number(s.totalAmount || 0), 0);
    const bags = products
      .filter((p) => p.unit === 'bag')
      .reduce((sum, p) => sum + Number(p.availableQty || 0), 0);
    const kg = products
      .filter((p) => p.unit === 'kilogram')
      .reduce((sum, p) => sum + Number(p.availableQty || 0), 0);
    return { count: todaySales.length, totalAmount, bags, kg };
  }, [sales, products, todayStr]);

  const recentTransactions = movements.slice(0, 6);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff Operations Dashboard"
        subtitle="Record customer purchases, receive rice deliveries, and monitor store stock availability."
        actions={
          <>
            <Link
              to="/staff/inventory/stock-in"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm font-semibold text-[#245C3A] hover:bg-[#E9DCC5]/40"
            >
              <ArrowDownCircle className="w-4 h-4" />
              Record Stock In
            </Link>
            <Link
              to="/staff/sales/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#245C3A] text-white text-sm font-semibold hover:bg-[#1C492E]"
            >
              <Plus className="w-4 h-4" />
              Record New Sale
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="Today's Sales"
          value={formatCurrency(todayStats.totalAmount)}
          subtitle={`${todayStats.count} transaction${todayStats.count === 1 ? '' : 's'} today`}
          icon={TrendingUp}
          tone="forest"
          onClick={() => navigate('/staff/sales/history')}
        />
        <StatCard
          title="Available Rice Stocks"
          value={`${formatNumber(todayStats.bags)} bags • ${formatNumber(todayStats.kg)} kg`}
          subtitle={`${products.length} rice varieties available`}
          icon={Boxes}
          tone="sage"
          onClick={() => navigate('/staff/inventory/availability')}
        />
        <StatCard
          title="Low Stock Notifications"
          value={formatNumber(lowStockProducts.length)}
          subtitle={
            lowStockProducts.length > 0
              ? 'Items needing restock attention'
              : 'All rice varieties in good supply'
          }
          icon={AlertTriangle}
          tone={lowStockProducts.length > 0 ? 'warning' : 'default'}
          onClick={() => navigate('/staff/inventory/availability')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Low Stock Panel */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-[#A8BFA0]/50 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#29352D]">Low Stock Notifications</h2>
            <Link
              to="/staff/inventory/availability"
              className="text-xs font-semibold text-[#245C3A] hover:underline"
            >
              Stock Availability →
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="text-sm text-[#58685D] py-6 text-center bg-[#FAF9F3] rounded-xl">
              No low stock alerts right now.
            </p>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.map((p) => {
                const st = getStockStatus(p.availableQty, p.minStockLevel);
                return (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold">{p.name}</p>
                        <StatusBadge label={st.label} variant={st.key === 'out' ? 'red' : 'amber'} />
                      </div>
                      <p className="text-xs text-amber-900 mt-1">
                        Remaining: <strong>{p.availableQty}</strong> {p.unit === 'kilogram' ? 'kg' : 'bags'} (Min: {p.minStockLevel})
                      </p>
                    </div>
                    <Link
                      to={`/staff/inventory/stock-in?productId=${p.id}`}
                      className="px-3 py-1.5 rounded-lg bg-[#245C3A] text-white text-xs font-semibold hover:bg-[#1C492E]"
                    >
                      Receive Stock
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#A8BFA0]/50 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Receipt className="w-5 h-5 text-[#245C3A]" />
              <h2 className="text-base font-bold text-[#29352D]">Recent Transactions</h2>
            </div>
            <Link
              to="/staff/transactions"
              className="text-xs font-semibold text-[#245C3A] hover:underline"
            >
              View all →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-[#E9DCC5] text-xs uppercase text-[#58685D]">
                <tr>
                  <th className="py-2 pr-3">Ref</th>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Rice Product</th>
                  <th className="py-2 pr-3">Type</th>
                  <th className="py-2 text-right">Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FAF9F3]">
                {recentTransactions.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2.5 pr-3 font-semibold text-[#245C3A]">{m.reference}</td>
                    <td className="py-2.5 pr-3 text-xs text-[#58685D]">{formatDateTime(m.date)}</td>
                    <td className="py-2.5 pr-3 font-medium">{m.productName}</td>
                    <td className="py-2.5 pr-3">
                      <StatusBadge
                        label={m.type}
                        variant={m.type === 'Stock In' ? 'green' : 'amber'}
                      />
                    </td>
                    <td className="py-2.5 text-right font-bold">
                      {m.type === 'Stock In' ? '+' : '-'}
                      {m.quantity} {m.unit === 'kilogram' ? 'kg' : 'bags'}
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
