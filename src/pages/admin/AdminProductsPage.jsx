import React, { useMemo, useState } from 'react';
import { Edit2, Package, Plus } from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { RICE_CATEGORIES } from '../../data/seedData';
import { formatCurrency, getStockStatus } from '../../utils/formatters';
import {
  EmptyState,
  Modal,
  PageHeader,
  SearchInput,
  StatusBadge,
} from '../../components/common/UIPrimitives';

const INITIAL_FORM = {
  name: '',
  category: RICE_CATEGORIES[0],
  unit: 'bag',
  buyingPrice: '',
  sellingPrice: '',
  availableQty: '',
  minStockLevel: 15,
  origin: 'Nueva Ecija',
  grainType: '',
  description: '',
  visualTheme: 'premium',
};

export function AdminProductsPage() {
  const { products, addProduct, updateProduct } = useERP();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState('');

  const openAdd = () => {
    setEditing(null);
    setForm(INITIAL_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name,
      category: p.category,
      unit: p.unit,
      buyingPrice: p.buyingPrice,
      sellingPrice: p.sellingPrice,
      availableQty: p.availableQty,
      minStockLevel: p.minStockLevel,
      origin: p.origin || 'Nueva Ecija',
      grainType: p.grainType || '',
      description: p.description || '',
      visualTheme: p.visualTheme || 'premium',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim()) {
      setFormError('Rice name is required.');
      return;
    }
    if (Number(form.buyingPrice) <= 0 || Number(form.sellingPrice) <= 0) {
      setFormError('Buying and selling prices must be greater than zero.');
      return;
    }
    if (Number(form.availableQty) < 0 || Number(form.minStockLevel) < 0) {
      setFormError('Stock quantities cannot be negative.');
      return;
    }

    if (editing) {
      updateProduct(editing.id, form);
    } else {
      addProduct(form);
    }
    setModalOpen(false);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (q) {
        return (
          p.id.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, search, categoryFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rice Products"
        subtitle="Manage rice varieties, pricing (₱), units (bag or kilogram), and minimum stock levels."
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#245C3A] text-white text-sm font-semibold hover:bg-[#1C492E]"
          >
            <Plus className="w-4 h-4" />
            Add Rice Product
          </button>
        }
      />

      <div className="rounded-2xl bg-white border border-[#A8BFA0]/50 p-4 shadow-xs flex flex-wrap items-center gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search Product ID or rice name..." />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-[#A8BFA0]/80 bg-white text-sm"
        >
          <option value="All">All Categories</option>
          {RICE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No rice products match your search"
          description="Try clearing filters or add a new rice variety."
        />
      ) : (
        <div className="rounded-2xl bg-white border border-[#A8BFA0]/50 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF9F3] border-b border-[#E9DCC5] text-xs uppercase tracking-wider text-[#58685D]">
                <tr>
                  <th className="py-3 px-4">Product ID</th>
                  <th className="py-3 px-4">Rice Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Unit</th>
                  <th className="py-3 px-4">Buying Price</th>
                  <th className="py-3 px-4">Selling Price</th>
                  <th className="py-3 px-4">Available Qty</th>
                  <th className="py-3 px-4">Min Stock</th>
                  <th className="py-3 px-4">Stock Status</th>
                  <th className="py-3 px-4 text-right">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FAF9F3]">
                {filtered.map((p) => {
                  const status = getStockStatus(p.availableQty, p.minStockLevel);
                  return (
                    <tr key={p.id} className="hover:bg-[#FAF9F3]/75">
                      <td className="py-3 px-4 font-bold text-[#245C3A]">{p.id}</td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#29352D]">{p.name}</p>
                        <p className="text-[11px] text-[#58685D]">{p.origin}</p>
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge label={p.category} variant="beige" />
                      </td>
                      <td className="py-3 px-4 capitalize">{p.unit}</td>
                      <td className="py-3 px-4 text-[#58685D]">{formatCurrency(p.buyingPrice)}</td>
                      <td className="py-3 px-4 font-bold text-[#245C3A]">
                        {formatCurrency(p.sellingPrice)}
                      </td>
                      <td className="py-3 px-4 font-bold">{p.availableQty}</td>
                      <td className="py-3 px-4 text-[#58685D]">{p.minStockLevel}</td>
                      <td className="py-3 px-4">
                        <StatusBadge
                          label={status.label}
                          variant={status.key === 'ok' ? 'green' : status.key === 'low' ? 'amber' : 'red'}
                        />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#245C3A] hover:bg-[#E9F3EC]"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name} (${editing.id})` : 'Add New Rice Product'}
        subtitle="Changes sync across Admin, Staff POS, and Customer Catalog."
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Rice Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g., Sinandomeng Rice"
                className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm"
              >
                {RICE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Unit
              </label>
              <select
                value={form.unit}
                onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm"
              >
                <option value="bag">Bag (25kg)</option>
                <option value="kilogram">Kilogram (kg)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Buying Price (₱)
              </label>
              <input
                type="number"
                min="1"
                step="0.01"
                value={form.buyingPrice}
                onChange={(e) => setForm((f) => ({ ...f, buyingPrice: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Selling Price (₱)
              </label>
              <input
                type="number"
                min="1"
                step="0.01"
                value={form.sellingPrice}
                onChange={(e) => setForm((f) => ({ ...f, sellingPrice: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Available Qty
              </label>
              <input
                type="number"
                min="0"
                value={form.availableQty}
                onChange={(e) => setForm((f) => ({ ...f, availableQty: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Min Stock Level
              </label>
              <input
                type="number"
                min="0"
                value={form.minStockLevel}
                onChange={(e) => setForm((f) => ({ ...f, minStockLevel: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Origin
              </label>
              <input
                type="text"
                value={form.origin}
                onChange={(e) => setForm((f) => ({ ...f, origin: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Description (Customer Catalog)
            </label>
            <textarea
              rows="2"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm"
            />
          </div>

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
              {editing ? 'Save Product' : 'Add Product'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
