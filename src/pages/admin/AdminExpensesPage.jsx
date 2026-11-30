import React, { useMemo, useState } from 'react';
import { DollarSign, Edit2, Plus, Trash2 } from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { EXPENSE_CATEGORIES } from '../../data/seedData';
import { formatCurrency, formatDateTime, toLocalDateString } from '../../utils/formatters';
import {
  ConfirmDialog,
  EmptyState,
  Modal,
  PageHeader,
  SearchInput,
  StatusBadge,
} from '../../components/common/UIPrimitives';

export function AdminExpensesPage() {
  const { expenses, addExpense, updateExpense, deleteExpense } = useERP();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    description: '',
    category: EXPENSE_CATEGORIES[0],
    amount: '',
    reference: '',
    date: toLocalDateString(),
  });
  const [formError, setFormError] = useState('');

  const openAdd = () => {
    setEditing(null);
    setForm({
      description: '',
      category: EXPENSE_CATEGORIES[0],
      amount: '',
      reference: '',
      date: toLocalDateString(),
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (exp) => {
    setEditing(exp);
    setForm({
      description: exp.description,
      category: exp.category,
      amount: exp.amount,
      reference: exp.reference || '',
      date: toLocalDateString(exp.date),
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.description.trim() || Number(form.amount) <= 0) {
      setFormError('Please enter an expense description and an amount greater than ₱0.');
      return;
    }
    const res = editing ? updateExpense(editing.id, form) : addExpense(form);
    if (!res.ok) {
      setFormError(res.error);
      return;
    }
    setModalOpen(false);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses
      .filter((e) => {
        if (categoryFilter !== 'All' && e.category !== categoryFilter) return false;
        if (q) {
          const hit =
            e.id.toLowerCase().includes(q) ||
            e.description.toLowerCase().includes(q) ||
            e.category.toLowerCase().includes(q) ||
            (e.reference || '').toLowerCase().includes(q);
          if (!hit) return false;
        }
        const day = toLocalDateString(e.date);
        if (dateFrom && day < dateFrom) return false;
        if (dateTo && day > dateTo) return false;
        return true;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [expenses, search, categoryFilter, dateFrom, dateTo]);

  const totalFiltered = filtered.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expense Records"
        subtitle="Track and categorize operating expenses such as supplier restocks, rent, utilities, and delivery fuel."
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#245C3A] text-white text-sm font-semibold hover:bg-[#1C492E] transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Record Expense
          </button>
        }
      />

      <div className="rounded-2xl bg-white border border-[#A8BFA0]/50 p-4 shadow-xs flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#58685D] mb-1">
            Search
          </label>
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search description, ID, or reference..."
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#58685D] mb-1">
            Category
          </label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#A8BFA0]/80 bg-white text-sm"
          >
            <option value="All">All Categories</option>
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#58685D] mb-1">
            From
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
            To
          </label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#A8BFA0]/80 bg-white text-sm"
          />
        </div>
      </div>

      <div className="rounded-2xl bg-[#E9DCC5]/55 border border-[#D6AE55]/50 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium text-[#29352D]">
          Showing <strong>{filtered.length}</strong> expense record{filtered.length === 1 ? '' : 's'}
        </span>
        <span className="text-base font-bold text-[#29352D]">
          Total Expenses: {formatCurrency(totalFiltered)}
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={DollarSign}
          title="No expense records found"
          description="Record a store expense or adjust your filters."
        />
      ) : (
        <div className="rounded-2xl bg-white border border-[#A8BFA0]/50 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF9F3] border-b border-[#E9DCC5] text-xs uppercase tracking-wider text-[#58685D]">
                <tr>
                  <th className="py-3 px-4">Expense ID</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FAF9F3]">
                {filtered.map((exp) => (
                  <tr key={exp.id} className="hover:bg-[#FAF9F3]/70">
                    <td className="py-3 px-4 font-bold text-[#245C3A]">{exp.id}</td>
                    <td className="py-3 px-4 text-xs text-[#58685D] whitespace-nowrap">
                      {formatDateTime(exp.date)}
                    </td>
                    <td className="py-3 px-4 font-medium">{exp.description}</td>
                    <td className="py-3 px-4">
                      <StatusBadge label={exp.category} variant="beige" />
                    </td>
                    <td className="py-3 px-4 text-xs text-[#58685D]">{exp.reference || '—'}</td>
                    <td className="py-3 px-4 text-right font-bold text-[#29352D]">
                      {formatCurrency(exp.amount)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(exp)}
                        className="p-1.5 rounded-lg text-[#245C3A] hover:bg-[#E9F3EC] mr-1"
                        title="Edit expense"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(exp)}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                        title="Delete expense"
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Expense ${editing.id}` : 'Record Store Expense'}
        subtitle="Automatically updates Income Summary and Financial Reports."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {formError}
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Expense Description
            </label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="e.g., Electricity bill or rice sack packaging"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Amount (₱)
              </label>
              <input
                type="number"
                min="1"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                placeholder="0.00"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Receipt / Reference No.
              </label>
              <input
                type="text"
                value={form.reference}
                onChange={(e) => setForm((f) => ({ ...f, reference: e.target.value }))}
                placeholder="e.g., OR-1042"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] bg-white text-sm"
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
              {editing ? 'Update Expense' : 'Save Expense'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteExpense(deleteTarget.id)}
        title="Delete Expense Record"
        message={`Delete expense "${deleteTarget?.description}" (${formatCurrency(deleteTarget?.amount)})?`}
        confirmLabel="Delete Expense"
      />
    </div>
  );
}
