import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowUpCircle,
  CheckCircle2,
  ClipboardList,
  History,
} from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import {
  formatCurrency,
  formatDateTime,
  getStockStatus,
  toLocalDateString,
} from '../../utils/formatters';
import {
  ConfirmDialog,
  EmptyState,
  PageHeader,
  SearchInput,
  StatusBadge,
} from '../../components/common/UIPrimitives';

export function StockInFormPanel({ backToLowStockPath }) {
  const [searchParams] = useSearchParams();
  const preselected = searchParams.get('productId');
  const { products, movements, recordStockIn, notify } = useERP();

  const [form, setForm] = useState({
    productId: preselected || products[0]?.id || '',
    quantity: 10,
    supplier: 'Nueva Ecija Rice Mill',
    reference: '',
    date: toLocalDateString(),
    notes: '',
  });

  const selected = products.find((p) => p.id === form.productId) || products[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = recordStockIn(form);
    if (!res.ok) {
      notify(res.error, 'error');
      return;
    }
    setForm((f) => ({ ...f, quantity: 10, reference: '', notes: '' }));
  };

  const recentIn = movements.filter((m) => m.type === 'Stock In').slice(0, 6);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Record Stock In (Incoming Rice Delivery)"
        subtitle="Add incoming rice sacks or kilograms to inventory and update movement logs."
        actions={
          backToLowStockPath && (
            <Link
              to={backToLowStockPath}
              className="px-4 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm font-semibold text-[#245C3A] hover:bg-[#E9DCC5]/40"
            >
              View Low Stock Alerts
            </Link>
          )
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 rounded-2xl bg-white border border-[#A8BFA0]/55 p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2 text-[#245C3A] mb-1">
            <ArrowDownCircle className="w-5 h-5" />
            <h2 className="text-base font-bold">Incoming Delivery Details</h2>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Select Rice Product
            </label>
            <select
              value={form.productId}
              onChange={(e) => setForm((f) => ({ ...f, productId: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.id}) — Current: {p.availableQty} {p.unit === 'kilogram' ? 'kg' : 'bags'}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Received Quantity ({selected?.unit === 'kilogram' ? 'kg' : 'bags'})
              </label>
              <input
                type="number"
                min="1"
                value={form.quantity}
                onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Delivery Date
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Supplier / Rice Mill
              </label>
              <input
                type="text"
                value={form.supplier}
                onChange={(e) => setForm((f) => ({ ...f, supplier: e.target.value }))}
                placeholder="e.g., Sta. Rosa Rice Mill"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Delivery Receipt No.
              </label>
              <input
                type="text"
                value={form.reference}
                onChange={(e) => setForm((f) => ({ ...f, reference: e.target.value }))}
                placeholder="e.g., DEL-2026-08"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Notes (Optional)
            </label>
            <input
              type="text"
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Condition or batch info"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
            />
          </div>

          {selected && (
            <div className="p-4 rounded-xl bg-[#E9F3EC] border border-[#A8BFA0] flex items-center justify-between text-sm">
              <span>
                Current: <strong>{selected.availableQty}</strong> → After Stock In:
              </span>
              <span className="text-lg font-bold text-[#245C3A]">
                {Number(selected.availableQty) + Number(form.quantity || 0)}{' '}
                {selected.unit === 'kilogram' ? 'kg' : 'bags'}
              </span>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#245C3A] text-white text-sm font-semibold hover:bg-[#1C492E] transition-colors"
          >
            Confirm Stock In Delivery
          </button>
        </form>

        <div className="lg:col-span-6 rounded-2xl bg-white border border-[#A8BFA0]/55 p-6 shadow-xs">
          <h2 className="text-base font-bold text-[#29352D] mb-4">Recent Stock In Deliveries</h2>
          <div className="space-y-3">
            {recentIn.map((m) => (
              <div
                key={m.id}
                className="p-3.5 rounded-xl bg-[#FAF9F3] border border-[#E9DCC5] flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#29352D]">{m.productName}</p>
                  <p className="text-xs text-[#58685D]">{m.notes}</p>
                  <p className="text-[11px] text-[#58685D] mt-0.5">
                    {formatDateTime(m.date)} • Ref: {m.reference}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#E9F3EC] text-[#245C3A] text-xs font-bold shrink-0">
                  +{m.quantity} {m.unit === 'kilogram' ? 'kg' : 'bags'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminStockInPage() {
  return <StockInFormPanel backToLowStockPath="/admin/inventory/low-stock" />;
}

export function AdminStockOutPage() {
  const { products, movements, recordStockOut, notify } = useERP();
  const [form, setForm] = useState({
    productId: products[0]?.id || '',
    quantity: 1,
    reason: 'Damaged / Torn Sack',
    reference: '',
    date: toLocalDateString(),
    notes: '',
  });
  const [confirmOpen, setConfirmOpen] = useState(false);

  const selected = products.find((p) => p.id === form.productId) || products[0];
  const recentOut = movements.filter((m) => m.type === 'Stock Out').slice(0, 6);

  const handleConfirm = () => {
    const res = recordStockOut(form);
    if (!res.ok) {
      notify(res.error, 'error');
      return;
    }
    setForm((f) => ({ ...f, quantity: 1, reference: '', notes: '' }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Record Stock Out (Manual Deduction)"
        subtitle="Deduct stock for damaged sacks, spoilage, internal use, or inventory count adjustments. (Sales deduct stock automatically.)"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setConfirmOpen(true);
          }}
          className="lg:col-span-6 rounded-2xl bg-white border border-[#A8BFA0]/55 p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2 text-amber-800 mb-1">
            <ArrowUpCircle className="w-5 h-5" />
            <h2 className="text-base font-bold">Stock Out Deduction</h2>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Rice Product
            </label>
            <select
              value={form.productId}
              onChange={(e) => setForm((f) => ({ ...f, productId: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — Available: {p.availableQty} {p.unit === 'kilogram' ? 'kg' : 'bags'}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Quantity to Deduct ({selected?.unit === 'kilogram' ? 'kg' : 'bags'})
              </label>
              <input
                type="number"
                min="1"
                value={form.quantity}
                onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Date
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Reason
              </label>
              <select
                value={form.reason}
                onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
              >
                <option value="Damaged / Torn Sack">Damaged / Torn Sack</option>
                <option value="Spoilage / Moisture">Spoilage / Moisture</option>
                <option value="Store / Family Consumption">Store / Family Consumption</option>
                <option value="Physical Count Adjustment">Physical Count Adjustment</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Reference No.
              </label>
              <input
                type="text"
                value={form.reference}
                onChange={(e) => setForm((f) => ({ ...f, reference: e.target.value }))}
                placeholder="e.g., ADJ-019"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Notes
            </label>
            <input
              type="text"
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Explain reason for manual stock reduction"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#245C3A] text-white text-sm font-semibold hover:bg-[#1C492E]"
          >
            Record Stock Out
          </button>
        </form>

        <div className="lg:col-span-6 rounded-2xl bg-white border border-[#A8BFA0]/55 p-6 shadow-xs">
          <h2 className="text-base font-bold text-[#29352D] mb-4">Recent Stock Out Movements</h2>
          <div className="space-y-3">
            {recentOut.map((m) => (
              <div
                key={m.id}
                className="p-3.5 rounded-xl bg-[#FAF9F3] border border-[#E9DCC5] flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#29352D]">{m.productName}</p>
                  <p className="text-xs text-[#58685D]">{m.notes}</p>
                  <p className="text-[11px] text-[#58685D] mt-0.5">
                    {formatDateTime(m.date)} • Ref: {m.reference}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold shrink-0">
                  -{m.quantity} {m.unit === 'kilogram' ? 'kg' : 'bags'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirm}
        title="Confirm Stock Out Deduction"
        message={`Deduct ${form.quantity} ${selected?.unit === 'kilogram' ? 'kg' : 'bag(s)'} from ${selected?.name}? Reason: ${form.reason}.`}
        confirmLabel="Confirm Deduction"
        tone="primary"
      />
    </div>
  );
}

export function AdminStockMonitoringPage() {
  const { products, updateProduct } = useERP();
  const [search, setSearch] = useState('');

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.trim().toLowerCase()) ||
      p.id.toLowerCase().includes(search.trim().toLowerCase())
  );

  const totalCostValue = products.reduce(
    (sum, p) => sum + Number(p.availableQty) * Number(p.buyingPrice),
    0
  );
  const totalRetailValue = products.reduce(
    (sum, p) => sum + Number(p.availableQty) * Number(p.sellingPrice),
    0
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Monitoring"
        subtitle="Monitor real-time stock quantities, adjust minimum stock thresholds, and inspect inventory valuation."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white border border-[#A8BFA0]/60 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#58685D]">
            Inventory Cost Value (Buying Price)
          </p>
          <p className="text-2xl font-bold text-[#29352D] mt-1">{formatCurrency(totalCostValue)}</p>
        </div>
        <div className="rounded-2xl bg-[#E9F3EC] border border-[#A8BFA0] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#245C3A]">
            Estimated Retail Value (Selling Price)
          </p>
          <p className="text-2xl font-bold text-[#245C3A] mt-1">{formatCurrency(totalRetailValue)}</p>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-[#A8BFA0]/50 p-4 shadow-xs">
        <SearchInput value={search} onChange={setSearch} placeholder="Filter rice varieties..." />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((p) => {
          const st = getStockStatus(p.availableQty, p.minStockLevel);
          const ratio = Math.min(
            100,
            Math.round((Number(p.availableQty) / Math.max(1, Number(p.minStockLevel) * 2.5)) * 100)
          );
          return (
            <div
              key={p.id}
              className="rounded-2xl bg-white border border-[#A8BFA0]/60 p-5 shadow-xs space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-[#4F8A55]">{p.id}</span>
                  <h3 className="text-base font-bold text-[#29352D]">{p.name}</h3>
                  <p className="text-xs text-[#58685D]">{p.category}</p>
                </div>
                <StatusBadge
                  label={st.label}
                  variant={st.key === 'ok' ? 'green' : st.key === 'low' ? 'amber' : 'red'}
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span>
                    Available: {p.availableQty} {p.unit === 'kilogram' ? 'kg' : 'bags'}
                  </span>
                  <span className="text-[#58685D]">Min Level: {p.minStockLevel}</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#FAF9F3] border border-[#E9DCC5] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      st.key === 'ok' ? 'bg-[#4F8A55]' : st.key === 'low' ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${ratio}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#FAF9F3]">
                <label className="text-xs text-[#58685D] flex items-center gap-2">
                  <span>Min Level:</span>
                  <input
                    type="number"
                    min="0"
                    value={p.minStockLevel}
                    onChange={(e) =>
                      updateProduct(p.id, { minStockLevel: Math.max(0, Number(e.target.value)) })
                    }
                    className="w-16 px-2 py-1 rounded-lg border border-[#A8BFA0] text-xs font-semibold text-[#29352D]"
                  />
                </label>
                <Link
                  to={`/admin/inventory/stock-in?productId=${p.id}`}
                  className="px-3 py-1.5 rounded-lg bg-[#245C3A] text-white text-xs font-semibold hover:bg-[#1C492E]"
                >
                  + Stock In
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AdminLowStockPage() {
  const { lowStockProducts } = useERP();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Low Stock Alerts"
        subtitle="Rice varieties that have reached or fallen below their minimum stock threshold."
      />

      {lowStockProducts.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No Low Stock Alerts"
          description="All rice varieties are currently stocked above their minimum threshold."
          action={
            <Link
              to="/admin/inventory/monitoring"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#245C3A] text-white text-sm font-semibold"
            >
              <ClipboardList className="w-4 h-4" />
              Go to Stock Monitoring
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lowStockProducts.map((p) => {
            const st = getStockStatus(p.availableQty, p.minStockLevel);
            return (
              <div
                key={p.id}
                className="rounded-2xl bg-amber-50/80 border border-amber-300 p-5 flex flex-col justify-between gap-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-amber-100 text-amber-800 shrink-0">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-amber-900">{p.id}</p>
                      <h3 className="text-lg font-bold text-[#29352D]">{p.name}</h3>
                      <p className="text-xs text-[#58685D] mt-0.5">
                        Available: <strong className="text-amber-900">{p.availableQty}</strong>{' '}
                        {p.unit === 'kilogram' ? 'kg' : 'bags'} • Minimum Required:{' '}
                        <strong>{p.minStockLevel}</strong>
                      </p>
                    </div>
                  </div>
                  <StatusBadge label={st.label} variant={st.key === 'out' ? 'red' : 'amber'} />
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-amber-200/70">
                  <span className="text-xs text-amber-900">
                    Buying Price: <strong>{formatCurrency(p.buyingPrice)}</strong> /{' '}
                    {p.unit === 'kilogram' ? 'kg' : 'bag'}
                  </span>
                  <Link
                    to={`/admin/inventory/stock-in?productId=${p.id}`}
                    className="px-4 py-2 rounded-xl bg-[#245C3A] text-white text-xs font-semibold hover:bg-[#1C492E]"
                  >
                    Restock Now →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function AdminTransactionsPage() {
  const { movements } = useERP();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return movements.filter((m) => {
      if (typeFilter !== 'All' && m.type !== typeFilter) return false;
      if (q) {
        return (
          m.id.toLowerCase().includes(q) ||
          m.productName.toLowerCase().includes(q) ||
          m.reference.toLowerCase().includes(q) ||
          (m.notes || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [movements, search, typeFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Movement & Transaction History"
        subtitle="Complete audit trail of all incoming deliveries, sales deductions, and manual stock adjustments."
      />

      <div className="rounded-2xl bg-white border border-[#A8BFA0]/50 p-4 shadow-xs flex flex-wrap items-center gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search movement ID, product, reference, or notes..."
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-[#A8BFA0]/80 bg-white text-sm"
        >
          <option value="All">All Movements</option>
          <option value="Stock In">Stock In Only</option>
          <option value="Stock Out">Stock Out Only</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={History}
          title="No stock movement records found"
          description="Try clearing your search or movement type filter."
        />
      ) : (
        <div className="rounded-2xl bg-white border border-[#A8BFA0]/50 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF9F3] border-b border-[#E9DCC5] text-xs uppercase tracking-wider text-[#58685D]">
                <tr>
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Rice Product</th>
                  <th className="py-3 px-4">Movement</th>
                  <th className="py-3 px-4">Qty</th>
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4">Recorded By</th>
                  <th className="py-3 px-4">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FAF9F3]">
                {filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-[#FAF9F3]/70">
                    <td className="py-3 px-4 font-bold text-[#245C3A]">{m.id}</td>
                    <td className="py-3 px-4 text-xs text-[#58685D] whitespace-nowrap">
                      {formatDateTime(m.date)}
                    </td>
                    <td className="py-3 px-4 font-semibold">{m.productName}</td>
                    <td className="py-3 px-4">
                      <StatusBadge
                        label={m.type}
                        variant={m.type === 'Stock In' ? 'green' : 'amber'}
                      />
                    </td>
                    <td className="py-3 px-4 font-bold">
                      {m.type === 'Stock In' ? '+' : '-'}
                      {m.quantity} {m.unit === 'kilogram' ? 'kg' : 'bag(s)'}
                    </td>
                    <td className="py-3 px-4 text-xs font-medium">{m.reference}</td>
                    <td className="py-3 px-4 text-xs text-[#58685D]">{m.actor}</td>
                    <td className="py-3 px-4 text-xs text-[#58685D]">{m.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
