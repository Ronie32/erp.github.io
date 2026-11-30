import React, { useMemo, useState } from 'react';
import { CheckCircle2, Receipt, ShoppingBag } from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { formatCurrency, formatDateTime, getStockStatus, toLocalDateString } from '../../utils/formatters';
import {
  ConfirmDialog,
  EmptyState,
  PageHeader,
  SearchInput,
  StatusBadge,
} from '../../components/common/UIPrimitives';

export function StaffNewSalePage() {
  const { products, recordSale, notify } = useERP();
  const [form, setForm] = useState({
    productId: products[0]?.id || '',
    quantity: 1,
    customerName: '',
    paymentMethod: 'Cash',
    notes: '',
  });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [lastReceipt, setLastReceipt] = useState(null);

  const selectedProduct = products.find((p) => p.id === form.productId) || products[0];
  const calculatedTotal = selectedProduct
    ? Number(form.quantity || 0) * Number(selectedProduct.sellingPrice)
    : 0;

  const handleValidate = (e) => {
    e.preventDefault();
    if (!selectedProduct) return;
    const qty = Number(form.quantity);
    if (!qty || qty <= 0) {
      notify('Please enter a quantity greater than zero.', 'error');
      return;
    }
    if (qty > selectedProduct.availableQty) {
      notify(
        `Insufficient stock! Only ${selectedProduct.availableQty} available for ${selectedProduct.name}.`,
        'error'
      );
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmSale = () => {
    const res = recordSale({
      ...form,
      date: toLocalDateString(),
      source: 'Walk-in POS',
    });
    if (!res.ok) {
      notify(res.error, 'error');
      return;
    }
    setLastReceipt(res.sale);
    setForm((f) => ({ ...f, quantity: 1, customerName: '', notes: '' }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Record New Customer Sale"
        subtitle="Select a rice product, enter quantity sold, and confirm. Inventory and Admin sales reports update automatically."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleValidate}
          className="lg:col-span-7 rounded-2xl bg-white border border-[#A8BFA0]/55 p-6 shadow-xs space-y-5"
        >
          <div className="flex items-center gap-2 text-[#245C3A]">
            <ShoppingBag className="w-5 h-5" />
            <h2 className="text-base font-bold">Point of Sale Entry</h2>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Select Rice Product
            </label>
            <select
              value={form.productId}
              onChange={(e) => setForm((f) => ({ ...f, productId: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id} disabled={p.availableQty <= 0}>
                  {p.name} — {formatCurrency(p.sellingPrice)} / {p.unit === 'kilogram' ? 'kg' : 'bag'} (Available:{' '}
                  {p.availableQty})
                </option>
              ))}
            </select>
          </div>

          {selectedProduct && (
            <div className="p-4 rounded-xl bg-[#FAF9F3] border border-[#E9DCC5] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-bold text-sm text-[#29352D]">{selectedProduct.name}</p>
                <p className="text-[#58685D]">
                  Unit Price: <strong>{formatCurrency(selectedProduct.sellingPrice)}</strong> per{' '}
                  {selectedProduct.unit === 'kilogram' ? 'kg' : 'bag (25kg)'}
                </p>
              </div>
              {(() => {
                const st = getStockStatus(selectedProduct.availableQty, selectedProduct.minStockLevel);
                return (
                  <div className="text-right">
                    <StatusBadge
                      label={`${selectedProduct.availableQty} ${
                        selectedProduct.unit === 'kilogram' ? 'kg' : 'bags'
                      } in stock`}
                      variant={st.key === 'ok' ? 'green' : st.key === 'low' ? 'amber' : 'red'}
                    />
                  </div>
                );
              })()}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                Quantity Sold ({selectedProduct?.unit === 'kilogram' ? 'kg' : 'bags'})
              </label>
              <input
                type="number"
                min="1"
                max={selectedProduct?.availableQty || 1}
                value={form.quantity}
                onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm font-semibold"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                Payment Method
              </label>
              <select
                value={form.paymentMethod}
                onChange={(e) => setForm((f) => ({ ...f, paymentMethod: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
              >
                <option value="Cash">Cash</option>
                <option value="GCash (Recorded)">GCash (Recorded)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                Customer Name (Optional)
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
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                Notes (Optional)
              </label>
              <input
                type="text"
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="e.g., Store pickup"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#E9DCC5]/65 border border-[#D6AE55]/50 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#58685D]">
                Total Amount Due
              </p>
              <p className="text-xs text-[#58685D]">Auto-calculated from selling price</p>
            </div>
            <p className="text-2xl font-bold text-[#245C3A]">{formatCurrency(calculatedTotal)}</p>
          </div>

          <button
            type="submit"
            disabled={!selectedProduct || selectedProduct.availableQty <= 0}
            className="w-full py-3 rounded-xl bg-[#245C3A] text-white text-sm font-semibold hover:bg-[#1C492E] disabled:opacity-50 transition-colors"
          >
            Confirm & Save Sale
          </button>
        </form>

        {/* Live Receipt Preview */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-[#A8BFA0]/55 p-6 shadow-xs flex flex-col justify-between">
          {lastReceipt ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[#245C3A]">
                <CheckCircle2 className="w-5 h-5" />
                <h2 className="text-base font-bold">Latest Sale Receipt</h2>
              </div>
              <div className="rounded-xl bg-[#FAF9F3] border border-[#E9DCC5] p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#58685D]">Receipt No.</span>
                  <span className="font-bold text-[#245C3A]">{lastReceipt.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#58685D]">Date</span>
                  <span>{formatDateTime(lastReceipt.date)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#58685D]">Customer</span>
                  <span>{lastReceipt.customerName}</span>
                </div>
                <hr className="border-[#E9DCC5]" />
                <div className="flex justify-between font-medium">
                  <span>
                    {lastReceipt.productName} × {lastReceipt.quantity}{' '}
                    {lastReceipt.unit === 'kilogram' ? 'kg' : 'bag(s)'}
                  </span>
                  <span>{formatCurrency(lastReceipt.totalAmount)}</span>
                </div>
                <hr className="border-[#E9DCC5]" />
                <div className="flex justify-between text-base font-bold text-[#245C3A]">
                  <span>Total Paid</span>
                  <span>{formatCurrency(lastReceipt.totalAmount)}</span>
                </div>
              </div>
              <p className="text-xs text-[#58685D]">
                Inventory stock has been deducted and financial sales records have been updated.
              </p>
            </div>
          ) : (
            <div className="my-auto text-center py-8">
              <Receipt className="w-10 h-10 text-[#A8BFA0] mx-auto mb-3" />
              <h3 className="text-sm font-bold text-[#29352D]">Sale Receipt Preview</h3>
              <p className="text-xs text-[#58685D] mt-1 max-w-xs mx-auto">
                Once you confirm a customer purchase, the receipt summary and stock confirmation will appear here.
              </p>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmSale}
        title="Confirm Customer Sale"
        message={`Record sale of ${form.quantity} ${
          selectedProduct?.unit === 'kilogram' ? 'kg' : 'bag(s)'
        } of ${selectedProduct?.name} for ${formatCurrency(calculatedTotal)}? Available stock will decrease automatically.`}
        confirmLabel="Complete Sale"
        tone="primary"
      />
    </div>
  );
}

export function StaffSalesHistoryPage() {
  const { sales } = useERP();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sales
      .filter((s) => {
        if (!q) return true;
        return (
          s.id.toLowerCase().includes(q) ||
          s.productName.toLowerCase().includes(q) ||
          s.customerName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [sales, search]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales History (Read-Only)"
        subtitle="View recorded customer purchases. Editing or deleting financial records is restricted to Admin."
      />

      <div className="rounded-2xl bg-white border border-[#A8BFA0]/50 p-4 shadow-xs">
        <SearchInput value={search} onChange={setSearch} placeholder="Search sale ID, rice product, or customer..." />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Receipt} title="No sales records found" description="Try another search query." />
      ) : (
        <div className="rounded-2xl bg-white border border-[#A8BFA0]/50 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF9F3] border-b border-[#E9DCC5] text-xs uppercase text-[#58685D]">
                <tr>
                  <th className="py-3 px-4">Sale ID</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Rice Product</th>
                  <th className="py-3 px-4">Qty</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Recorded By</th>
                  <th className="py-3 px-4 text-right">Total Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FAF9F3]">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-[#FAF9F3]/75">
                    <td className="py-3 px-4 font-bold text-[#245C3A]">{s.id}</td>
                    <td className="py-3 px-4 text-xs text-[#58685D]">{formatDateTime(s.date)}</td>
                    <td className="py-3 px-4 font-semibold">{s.productName}</td>
                    <td className="py-3 px-4">
                      {s.quantity} {s.unit === 'kilogram' ? 'kg' : 'bag(s)'}
                    </td>
                    <td className="py-3 px-4 text-[#58685D]">{s.customerName}</td>
                    <td className="py-3 px-4 text-xs text-[#58685D]">{s.recordedBy}</td>
                    <td className="py-3 px-4 text-right font-bold">{formatCurrency(s.totalAmount)}</td>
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
