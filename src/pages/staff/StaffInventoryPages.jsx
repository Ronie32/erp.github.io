import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { History, Package, Save, User } from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { formatCurrency, formatDateTime, getStockStatus } from '../../utils/formatters';
import { PageHeader, SearchInput, StatusBadge } from '../../components/common/UIPrimitives';
import { StockInFormPanel } from '../admin/AdminInventoryOperations';

export function StaffProductsPage() {
  const { products } = useERP();
  const [search, setSearch] = useState('');

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.trim().toLowerCase()) ||
      p.category.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rice Products Catalog"
        subtitle="View current selling prices and available stock levels before assisting customers."
      />
      <div className="rounded-2xl bg-white border border-[#A8BFA0]/50 p-4 shadow-xs">
        <SearchInput value={search} onChange={setSearch} placeholder="Search rice product or category..." />
      </div>

      <div className="rounded-2xl bg-white border border-[#A8BFA0]/50 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF9F3] border-b border-[#E9DCC5] text-xs uppercase text-[#58685D]">
              <tr>
                <th className="py-3 px-4">Product ID</th>
                <th className="py-3 px-4">Rice Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Unit</th>
                <th className="py-3 px-4">Selling Price</th>
                <th className="py-3 px-4">Available Qty</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FAF9F3]">
              {filtered.map((p) => {
                const st = getStockStatus(p.availableQty, p.minStockLevel);
                return (
                  <tr key={p.id} className="hover:bg-[#FAF9F3]/75">
                    <td className="py-3 px-4 font-bold text-[#245C3A]">{p.id}</td>
                    <td className="py-3 px-4 font-semibold">{p.name}</td>
                    <td className="py-3 px-4">
                      <StatusBadge label={p.category} variant="beige" />
                    </td>
                    <td className="py-3 px-4 capitalize">{p.unit}</td>
                    <td className="py-3 px-4 font-bold text-[#245C3A]">
                      {formatCurrency(p.sellingPrice)}
                    </td>
                    <td className="py-3 px-4 font-bold">{p.availableQty}</td>
                    <td className="py-3 px-4">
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
      </div>
    </div>
  );
}

export function StaffStockInPage() {
  return <StockInFormPanel backToLowStockPath="/staff/inventory/availability" />;
}

export function StaffStockAvailabilityPage() {
  const { products } = useERP();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Availability & Alerts"
        subtitle="Check rice stock levels and record incoming deliveries for low-stock items."
      />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {products.map((p) => {
          const st = getStockStatus(p.availableQty, p.minStockLevel);
          return (
            <div
              key={p.id}
              className={`rounded-2xl border p-5 shadow-xs space-y-3 ${
                st.key === 'ok'
                  ? 'bg-white border-[#A8BFA0]/60'
                  : 'bg-amber-50/75 border-amber-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-[#4F8A55]">{p.id}</span>
                  <h3 className="text-base font-bold text-[#29352D]">{p.name}</h3>
                </div>
                <StatusBadge
                  label={st.label}
                  variant={st.key === 'ok' ? 'green' : st.key === 'low' ? 'amber' : 'red'}
                />
              </div>
              <div className="text-sm">
                Available:{' '}
                <strong className="text-lg text-[#245C3A]">
                  {p.availableQty} {p.unit === 'kilogram' ? 'kg' : 'bags'}
                </strong>
                <p className="text-xs text-[#58685D]">Minimum level: {p.minStockLevel}</p>
              </div>
              <div className="pt-2 border-t border-[#E9DCC5]/70 flex justify-between items-center">
                <span className="text-xs font-semibold text-[#245C3A]">
                  {formatCurrency(p.sellingPrice)} / {p.unit === 'kilogram' ? 'kg' : 'bag'}
                </span>
                <Link
                  to={`/staff/inventory/stock-in?productId=${p.id}`}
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

export function StaffTransactionsPage() {
  const { movements } = useERP();
  const [search, setSearch] = useState('');

  const filtered = movements.filter((m) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      m.productName.toLowerCase().includes(q) ||
      m.reference.toLowerCase().includes(q) ||
      m.type.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operational Transaction History"
        subtitle="Track recent stock deliveries and sales stock deductions."
      />
      <div className="rounded-2xl bg-white border border-[#A8BFA0]/50 p-4 shadow-xs">
        <SearchInput value={search} onChange={setSearch} placeholder="Search product, type, or reference..." />
      </div>
      <div className="rounded-2xl bg-white border border-[#A8BFA0]/50 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF9F3] border-b border-[#E9DCC5] text-xs uppercase text-[#58685D]">
              <tr>
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Qty</th>
                <th className="py-3 px-4">Reference</th>
                <th className="py-3 px-4">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FAF9F3]">
              {filtered.map((m) => (
                <tr key={m.id}>
                  <td className="py-3 px-4 font-bold text-[#245C3A]">{m.id}</td>
                  <td className="py-3 px-4 text-xs text-[#58685D]">{formatDateTime(m.date)}</td>
                  <td className="py-3 px-4 font-semibold">{m.productName}</td>
                  <td className="py-3 px-4">
                    <StatusBadge
                      label={m.type}
                      variant={m.type === 'Stock In' ? 'green' : 'amber'}
                    />
                  </td>
                  <td className="py-3 px-4 font-bold">
                    {m.type === 'Stock In' ? '+' : '-'}
                    {m.quantity} {m.unit === 'kilogram' ? 'kg' : 'bags'}
                  </td>
                  <td className="py-3 px-4 text-xs">{m.reference}</td>
                  <td className="py-3 px-4 text-xs text-[#58685D]">{m.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function StaffProfilePage() {
  const { currentUser, updateProfile } = useERP();
  const [form, setForm] = useState({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    address: currentUser?.address || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (currentUser) updateProfile(currentUser.id, form);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader title="My Staff Profile" subtitle="Manage your contact details for store operations." />
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white border border-[#A8BFA0]/55 p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-[#E9DCC5]">
          <div className="w-12 h-12 rounded-2xl bg-[#245C3A] text-white font-bold flex items-center justify-center">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#29352D]">{currentUser?.name}</h2>
            <p className="text-xs text-[#4F8A55] font-semibold uppercase">
              Role: {currentUser?.role} • @{currentUser?.username}
            </p>
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Full Name</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] text-sm"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Email</label>
          <input
            type="text"
            value={currentUser?.email || ''}
            disabled
            className="w-full px-3.5 py-2 rounded-xl border border-[#E9DCC5] bg-[#FAF9F3] text-sm text-[#58685D]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Phone</label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Address</label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
            className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] text-sm"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#245C3A] text-white text-sm font-semibold hover:bg-[#1C492E]"
        >
          <Save className="w-4 h-4" />
          Save Profile
        </button>
      </form>
    </div>
  );
}
