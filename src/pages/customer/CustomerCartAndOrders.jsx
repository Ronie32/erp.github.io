import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Info, Minus, Plus, ShoppingBag, ShoppingCart, Trash2 } from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { ConfirmDialog, EmptyState, StatusBadge } from '../../components/common/UIPrimitives';

export function ShoppingCartPage() {
  const {
    products,
    cart,
    currentUser,
    updateCartQty,
    removeFromCart,
    submitCustomerOrder,
    notify,
  } = useERP();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customerName: currentUser?.name || 'Elena Reyes',
    phone: currentUser?.phone || '+63 919 604 7721',
    address: currentUser?.address || '42 Rizal Ave., Brgy. San Isidro, Cabanatuan City',
    fulfillmentType: 'Store Pickup',
    notes: '',
  });
  const [confirmOpen, setConfirmOpen] = useState(false);

  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      return {
        ...item,
        product,
        subtotal: item.quantity * product.sellingPrice,
      };
    })
    .filter(Boolean);

  const totalAmount = detailedItems.reduce((sum, i) => sum + i.subtotal, 0);

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.phone.trim() || !form.address.trim()) {
      notify('Please fill in your name, phone number, and address.', 'error');
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirm = () => {
    const res = submitCustomerOrder(form);
    if (!res.ok) {
      notify(res.error, 'error');
      return;
    }
    navigate('/orders');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#245C3A]">Shopping Cart</h1>
        <p className="text-sm text-[#58685D] mt-1">
          Review your selected rice items and submit a simulated order.
        </p>
      </div>

      {detailedItems.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="Your shopping cart is empty"
          description="Browse our quality Filipino rice varieties and add bags or kilograms to your cart."
          action={
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#245C3A] text-white text-sm font-semibold hover:bg-[#1C492E]"
            >
              <ShoppingBag className="w-4 h-4" />
              Browse Rice Products
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-7 space-y-4">
            {detailedItems.map(({ product, quantity, subtotal }) => (
              <div
                key={product.id}
                className="rounded-2xl bg-white border border-[#A8BFA0]/55 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <span className="text-[11px] font-bold text-[#4F8A55] uppercase">
                    {product.category}
                  </span>
                  <h2 className="text-base font-bold text-[#29352D]">{product.name}</h2>
                  <p className="text-xs text-[#58685D]">
                    {formatCurrency(product.sellingPrice)} /{' '}
                    {product.unit === 'kilogram' ? 'kg' : 'bag (25kg)'} • {product.availableQty}{' '}
                    available
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="inline-flex items-center rounded-xl border border-[#A8BFA0] bg-[#FAF9F3]">
                    <button
                      type="button"
                      onClick={() => updateCartQty(product.id, quantity - 1)}
                      className="p-2 text-[#245C3A] hover:bg-[#E9DCC5]/50 rounded-l-xl"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-sm font-bold">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(product.id, quantity + 1)}
                      className="p-2 text-[#245C3A] hover:bg-[#E9DCC5]/50 rounded-r-xl"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-base font-bold text-[#245C3A] w-24 text-right">
                    {formatCurrency(subtotal)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeFromCart(product.id)}
                    className="p-2 rounded-xl text-red-600 hover:bg-red-50"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary & Simulated Checkout */}
          <form
            onSubmit={handlePlaceOrder}
            className="lg:col-span-5 rounded-2xl bg-white border border-[#A8BFA0]/60 p-6 shadow-xs space-y-4 self-start"
          >
            <h2 className="text-lg font-bold text-[#29352D]">Simulated Order Checkout</h2>

            <div className="p-3 rounded-xl bg-[#E9DCC5]/45 border border-[#D6AE55]/50 flex items-start gap-2 text-xs text-[#29352D]">
              <Info className="w-4 h-4 text-[#245C3A] shrink-0 mt-0.5" />
              <span>
                <strong>Demo Only:</strong> No real payment gateway or delivery courier is connected. Submitting updates localStorage stock & ERP sales records for demonstration.
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Customer Name
              </label>
              <input
                type="text"
                value={form.customerName}
                onChange={(e) => setForm((f) => ({ ...f, customerName: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                  Contact Phone
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                  Fulfillment
                </label>
                <select
                  value={form.fulfillmentType}
                  onChange={(e) => setForm((f) => ({ ...f, fulfillmentType: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] text-sm"
                >
                  <option value="Store Pickup">Store Pickup (Pay at Counter)</option>
                  <option value="Local Delivery">Local Delivery (Cash on Delivery)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Address / Barangay
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Order Notes (Optional)
              </label>
              <input
                type="text"
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="e.g., Afternoon pickup"
                className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] text-sm"
              />
            </div>

            <div className="pt-3 border-t border-[#E9DCC5] space-y-2">
              <div className="flex justify-between text-sm text-[#58685D]">
                <span>Items ({detailedItems.length})</span>
                <span>{formatCurrency(totalAmount)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-[#245C3A]">
                <span>Order Total</span>
                <span>{formatCurrency(totalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#245C3A] text-white text-sm font-semibold hover:bg-[#1C492E]"
            >
              Submit Simulated Order
            </button>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirm}
        title="Confirm Simulated Order"
        message={`Submit simulated order for ${formatCurrency(totalAmount)} (${form.fulfillmentType})? This will deduct store stock and update Admin/Staff sales records.`}
        confirmLabel="Place Simulated Order"
        tone="primary"
      />
    </div>
  );
}

export function CustomerOrdersPage() {
  const { orders, currentUser } = useERP();

  const visibleOrders =
    currentUser?.role === 'customer'
      ? orders.filter(
          (o) =>
            o.customerEmail === currentUser.email ||
            o.customerName.toLowerCase() === currentUser.name.toLowerCase()
        )
      : orders;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-[#245C3A]">My Orders</h1>
          <p className="text-sm text-[#58685D] mt-1">
            History of your simulated rice orders placed at ARCR RICE Store.
          </p>
        </div>
        <Link
          to="/products"
          className="px-4 py-2 rounded-xl bg-[#245C3A] text-white text-sm font-semibold hover:bg-[#1C492E]"
        >
          Order More Rice
        </Link>
      </div>

      {visibleOrders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No orders placed yet"
          description="Browse our rice varieties and submit a simulated order to see it tracked here."
        />
      ) : (
        <div className="space-y-4">
          {visibleOrders.map((ord) => (
            <div
              key={ord.id}
              className="rounded-2xl bg-white border border-[#A8BFA0]/60 p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#FAF9F3]">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-base font-bold text-[#245C3A]">{ord.id}</span>
                    <StatusBadge label={ord.status} variant="green" />
                  </div>
                  <p className="text-xs text-[#58685D] mt-0.5">
                    {formatDateTime(ord.date)} • {ord.fulfillmentType} • {ord.customerName}
                  </p>
                </div>
                <p className="text-lg font-bold text-[#29352D]">
                  {formatCurrency(ord.totalAmount)}
                </p>
              </div>

              <div className="space-y-1.5">
                {ord.items.map((item) => (
                  <div
                    key={`${ord.id}-${item.productId}`}
                    className="flex items-center justify-between text-sm"
                  >
                    <span>
                      <strong>{item.productName}</strong> × {item.quantity}{' '}
                      {item.unit === 'kilogram' ? 'kg' : 'bag(s)'}
                    </span>
                    <span className="font-semibold">{formatCurrency(item.subtotal)}</span>
                  </div>
                ))}
              </div>

              {ord.notes && (
                <p className="text-xs text-[#58685D] bg-[#FAF9F3] px-3 py-2 rounded-xl">
                  Note: {ord.notes}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
