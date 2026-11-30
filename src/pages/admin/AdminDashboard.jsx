import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownCircle,
  Boxes,
  DollarSign,
  Package,
  Plus,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { formatCurrency, formatDateTime, formatNumber, getStockStatus } from '../../utils/formatters';
import { PageHeader, StatCard, StatusBadge } from '../../components/common/UIPrimitives';
import { SalesExpenseChart } from '../../components/common/SalesExpenseChart';

export function AdminDashboard() {
  const { products, sales, expenses, lowStockProducts } = useERP();
  const navigate = useNavigate();

  const metrics = useMemo(() => {
    const totalSales = sales.reduce((sum, s) => sum + Number(s.totalAmount || 0), 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const netIncome = totalSales - totalExpenses;
    const totalBags = products
      .filter((p) => p.unit === 'bag')
      .reduce((sum, p) => sum + Number(p.availableQty || 0), 0);
    const totalKg = products
      .filter((p) => p.unit === 'kilogram')
      .reduce((sum, p) => sum + Number(p.availableQty || 0), 0);

    return { totalSales, totalExpenses, netIncome, totalBags, totalKg };
  }, [products, sales, expenses]);

  const recentSales = sales.slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin / Owner Dashboard"
        subtitle="Real-time overview of ARCR RICE Store financial health and rice inventory."
        actions={
          <>
            <Link
              to="/admin/inventory/stock-in"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm font-semibold text-[#245C3A] hover:bg-[#E9DCC5]/40 transition-colors"
            >
              <ArrowDownCircle className="w-4 h-4" />
              Record Stock In
            </Link>
            <Link
              to="/admin/financial/sales"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#245C3A] text-white text-sm font-semibold hover:bg-[#1C492E] transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" />
              Record Sale
            </Link>
          </>
        }
      />

      {/* 6 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard
          title="Total Sales"
          value={formatCurrency(metrics.totalSales)}
          subtitle={`${sales.length} recorded transactions`}
          icon={TrendingUp}
          tone="forest"
          onClick={() => navigate('/admin/financial/sales')}
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(metrics.totalExpenses)}
          subtitle={`${expenses.length} expense entries`}
          icon={Wallet}
          tone="beige"
          onClick={() => navigate('/admin/financial/expenses')}
        />
        <StatCard
          title="Net Income"
          value={formatCurrency(metrics.netIncome)}
          subtitle={metrics.netIncome >= 0 ? 'Positive operating margin' : 'Expenses exceed sales'}
          icon={DollarSign}
          tone="sage"
          onClick={() => navigate('/admin/financial/income-summary')}
        />
        <StatCard
          title="Total Rice Products"
          value={formatNumber(products.length)}
          subtitle="Active rice varieties in catalog"
          icon={Package}
          onClick={() => navigate('/admin/inventory/products')}
        />
        <StatCard
          title="Total Available Stock"
          value={`${formatNumber(metrics.totalBags)} bags • ${formatNumber(metrics.totalKg)} kg`}
          subtitle="Combined warehouse & counter stock"
          icon={Boxes}
          onClick={() => navigate('/admin/inventory/monitoring')}
        />
        <StatCard
          title="Low Stock Alerts"
          value={formatNumber(lowStockProducts.length)}
          subtitle={
            lowStockProducts.length > 0
              ? 'Varieties at or below minimum level'
              : 'All rice varieties sufficiently stocked'
          }
          icon={AlertTriangle}
          tone={lowStockProducts.length > 0 ? 'warning' : 'default'}
          onClick={() => navigate('/admin/inventory/low-stock')}
        />
      </div>

      {/* Chart + Low Stock Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8">
          <SalesExpenseChart sales={sales} expenses={expenses} />
        </div>

        <div className="xl:col-span-4 rounded-2xl bg-white border border-[#A8BFA0]/50 p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-[#29352D]">Low Stock Warnings</h2>
              <p className="text-xs text-[#58685D]">Varieties needing replenishment</p>
            </div>
            <Link
              to="/admin/inventory/low-stock"
              className="text-xs font-semibold text-[#245C3A] hover:underline"
            >
              View all
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 bg-[#FAF9F3] rounded-xl border border-[#A8BFA0]/40">
              <Package className="w-8 h-8 text-[#4F8A55] mb-2" />
              <p className="text-sm font-semibold text-[#29352D]">Stock Levels Healthy</p>
              <p className="text-xs text-[#58685D] mt-1 px-4">
                No rice products are currently below their minimum stock level.
              </p>
            </div>
          ) : (
            <div className="space-y-3 flex-1">
              {lowStockProducts.map((p) => {
                const status = getStockStatus(p.availableQty, p.minStockLevel);
                return (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-[#29352D] truncate">{p.name}</p>
                        <StatusBadge label={status.label} variant={status.key === 'out' ? 'red' : 'amber'} />
                      </div>
                      <p className="text-xs text-amber-900 mt-1">
                        Available: <strong>{p.availableQty}</strong> {p.unit === 'kilogram' ? 'kg' : 'bags'} • Min:{' '}
                        {p.minStockLevel}
                      </p>
                    </div>
                    <Link
                      to={`/admin/inventory/stock-in?productId=${p.id}`}
                      className="shrink-0 px-3 py-1.5 rounded-lg bg-[#245C3A] text-white text-xs font-semibold hover:bg-[#1C492E]"
                    >
                      Restock
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Sales Activity */}
      <div className="rounded-2xl bg-white border border-[#A8BFA0]/50 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-[#29352D]">Recent Sales Transactions</h2>
            <p className="text-xs text-[#58685D]">Latest walk-in POS sales and customer orders</p>
          </div>
          <Link
            to="/admin/financial/sales"
            className="text-xs font-semibold text-[#245C3A] hover:underline"
          >
            Manage sales →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-[#E9DCC5] text-xs uppercase tracking-wider text-[#58685D]">
                <th className="py-2.5 pr-4">Sale ID</th>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Rice Product</th>
                <th className="py-2.5 pr-4">Qty</th>
                <th className="py-2.5 pr-4">Customer</th>
                <th className="py-2.5 pr-4">Source</th>
                <th className="py-2.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FAF9F3]">
              {recentSales.map((s) => (
                <tr key={s.id} className="hover:bg-[#FAF9F3]/80">
                  <td className="py-3 pr-4 font-semibold text-[#245C3A]">{s.id}</td>
                  <td className="py-3 pr-4 text-xs text-[#58685D]">{formatDateTime(s.date)}</td>
                  <td className="py-3 pr-4 font-medium">{s.productName}</td>
                  <td className="py-3 pr-4">
                    {s.quantity} {s.unit === 'kilogram' ? 'kg' : 'bag(s)'}
                  </td>
                  <td className="py-3 pr-4 text-[#58685D]">{s.customerName}</td>
                  <td className="py-3 pr-4">
                    <StatusBadge
                      label={s.source || 'Walk-in POS'}
                      variant={s.source === 'Customer Order' ? 'beige' : 'green'}
                    />
                  </td>
                  <td className="py-3 text-right font-bold text-[#29352D]">
                    {formatCurrency(s.totalAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
