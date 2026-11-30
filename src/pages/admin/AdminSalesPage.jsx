import React, { useMemo, useState } from 'react';
import { Edit2, Plus, Receipt, Trash2 } from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { formatCurrency, formatDateTime, toLocalDateString } from '../../utils/formatters';
import {
  ConfirmDialog,
  EmptyState,
  Modal,
  PageHeader,
  SearchInput,
  StatusBadge,
} from '../../components/common/UIPrimitives';

export function AdminSalesPage() {
  const { products, sales, recordSale, updateSale, deleteSale, notify } = useERP();
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState('date-desc');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSale, setEditingSale] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    productId: products[0]?.id || '',
    quantity: 1,
    customerName: '',
    paymentMethod: 'Cash',
    date: toLocalDateString(),
    notes: '',
  });
  const [formError, setFormError] = useState('');

  const selectedProduct = products.find((p) => p.id === form.productId);

  const openAddModal = () => {
    setEditingSale(null);
    setForm({
      productId: products[0]?.id || '',
      quantity: 1,
      customerName: '',
      paymentMethod: 'Cash',
      date: toLocalDateString(),
      notes: '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (sale) => {
    setEditingSale(sale);
    setForm({
      productId: sale.productId,
      quantity: sale.quantity,
      customerName: sale.customerName,
      paymentMethod: sale.paymentMethod || 'Cash',
      date: toLocalDateString(sale.date),
      notes: sale.notes || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.productId || Number(form.quantity) <= 0) {
      setFormError('Please select a rice product and enter a valid quantity.');
      return;
    }

    const res = editingSale
      ? updateSale(editingSale.id, form)
      : recordSale({ ...form, source: 'Walk-in POS' });

    if (!res.ok) {
      setFormError(res.error);
      notify(res.error, 'error');
      return;
    }
    setModalOpen(false);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sales
      .filter((s) => {
        if (q) {
          const hit =
            s.id.toLowerCase().includes(q) ||
            s.productName.toLowerCase().includes(q) ||
            s.customerName.toLowerCase().includes(q) ||
            (s.recordedBy || '').toLowerCase().includes(q);
          if (!hit) return false;
        }
        const day = toLocalDateString(s.date);
        if (dateFrom && day < dateFrom) return false;
        if (dateTo && day > dateTo) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'date-asc') return new Date(a.date) - new Date(b.date);
        if (sortBy === 'amount-desc') return b.totalAmount - a.totalAmount;
        if (sortBy === 'amount-asc') return a.totalAmount - b.totalAmount;
        return new Date(b.date) - new Date(a.date);
      });
  }, [sales, search, dateFrom, dateTo, sortBy]);

  const filteredTotal = filtered.reduce((sum, s) => sum + Number(s.totalAmount || 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales Records"
        subtitle="Manage all rice store sales transactions. Adding, editing, or deleting automatically updates inventory."
        actions={
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#245C3A] text-white text-sm font-semibold hover:bg-[#1C492E] transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Add Sales Record
          </button>
        }
      />

      {/* Filter Bar */}
      <div className="rounded-2xl bg-white border border-[#A8BFA0]/50 p-4 shadow-xs flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[220px]">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#58685D] mb-1">
            Search
          </label>
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by Sale ID, rice product, customer..."
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#58685D] mb-1">
            From Date
          </label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#A8BFA0]/80 bg-white text-sm"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#58685D] mb-1">
            To Date
          </label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#A8BFA0]/80 bg-white text-sm"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#58685D] mb-1">
            Sort By
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#A8BFA0]/80 bg-white text-sm"
          >
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="amount-desc">Highest Amount</option>
            <option value="amount-asc">Lowest Amount</option>
          </select>
        </div>
        {(search || dateFrom || dateTo) && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setDateFrom('');
              setDateTo('');
            }}
            className="px-3 py-2 rounded-xl text-xs font-semibold text-[#245C3A] bg-[#FAF9F3] border border-[#A8BFA0]/60 hover:bg-[#E9DCC5]/40"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Summary Banner */}
      <div className="rounded-2xl bg-[#E9F3EC] border border-[#A8BFA0] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium text-[#29352D]">
          Showing <strong>{filtered.length}</strong> sales transaction{filtered.length === 1 ? '' : 's'}
        </span>
        <span className="text-base font-bold text-[#245C3A]">
          Total Sales Revenue: {formatCurrency(filteredTotal)}
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No matching sales records"
          description="Try clearing your search or date filters, or add a new sample sale."
        />
      ) : (
        <div className="rounded-2xl bg-white border border-[#A8BFA0]/50 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF9F3] border-b border-[#E9DCC5] text-xs uppercase tracking-wider text-[#58685D]">
                <tr>
                  <th className="py-3 px-4">Sale ID</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Rice Product</th>
                  <th className="py-3 px-4">Qty</th>
                  <th className="py-3 px-4">Unit Price</th>
                  <th className="py-3 px-4">Total Amount</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FAF9F3]">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-[#FAF9F3]/70">
                    <td className="py-3 px-4 font-bold text-[#245C3A]">{s.id}</td>
                    <td className="py-3 px-4 text-xs text-[#58685D] whitespace-nowrap">
                      {formatDateTime(s.date)}
                    </td>
                    <td className="py-3 px-4 font-semibold">{s.productName}</td>
                    <td className="py-3 px-4">
                      {s.quantity} {s.unit === 'kilogram' ? 'kg' : 'bag(s)'}
                    </td>
                    <td className="py-3 px-4">{formatCurrency(s.unitPrice)}</td>
                    <td className="py-3 px-4 font-bold text-[#29352D]">
                      {formatCurrency(s.totalAmount)}
                    </td>
                    <td className="py-3 px-4 text-[#58685D]">{s.customerName}</td>
                    <td className="py-3 px-4">
                      <StatusBadge
                        label={s.source || 'Walk-in POS'}
                        variant={s.source === 'Customer Order' ? 'beige' : 'green'}
                      />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(s)}
                        className="p-1.5 rounded-lg text-[#245C3A] hover:bg-[#E9F3EC] mr-1"
                        title="Edit sale"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(s)}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                        title="Delete sale"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Sale Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSale ? `Edit Sale ${editingSale.id}` : 'Record New Sale'}
        subtitle="Inventory stock automatically adjusts when saving."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {formError}
            </div>
          )}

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
                  {p.name} — {formatCurrency(p.sellingPrice)} / {p.unit === 'kilogram' ? 'kg' : 'bag'} (Stock: {p.availableQty})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Quantity ({selectedProduct?.unit === 'kilogram' ? 'kg' : 'bags'})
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
                Sale Date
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
                Customer Name
              </label>
              <input
                type="text"
                value={form.customerName}
                onChange={(e) => setForm((f) => ({ ...f, customerName: e.target.value }))}
                placeholder="Walk-in Customer"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Payment Method
              </label>
              <select
                value={form.paymentMethod}
                onChange={(e) => setForm((f) => ({ ...f, paymentMethod: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
              >
                <option value="Cash">Cash</option>
                <option value="GCash (Recorded)">GCash (Recorded)</option>
                <option value="Bank Transfer (Recorded)">Bank Transfer (Recorded)</option>
              </select>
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
              placeholder="e.g., Retail or bulk order note"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
            />
          </div>

          {selectedProduct && (
            <div className="p-4 rounded-xl bg-[#E9DCC5]/55 border border-[#D6AE55]/50 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#58685D]">
                Calculated Total
              </span>
              <span className="text-xl font-bold text-[#245C3A]">
                {formatCurrency(Number(form.quantity || 0) * Number(selectedProduct.sellingPrice))}
              </span>
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#245C3A] text-white text-sm font-semibold hover:bg-[#1C492E]"
            >
              {editingSale ? 'Save Changes' : 'Confirm Sale'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteSale(deleteTarget.id)}
        title="Delete Sales Record"
        message={`Are you sure you want to delete sale ${deleteTarget?.id} (${deleteTarget?.productName})? Its sold quantity (${deleteTarget?.quantity}) will be restored to inventory.`}
        confirmLabel="Delete & Restore Stock"
      />
    </div>
  );
}
