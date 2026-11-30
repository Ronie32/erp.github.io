import React, { useState } from 'react';
import { Edit2, Plus, Power, Users } from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { formatDate } from '../../utils/formatters';
import {
  ConfirmDialog,
  Modal,
  PageHeader,
  SearchInput,
  StatusBadge,
} from '../../components/common/UIPrimitives';

const INITIAL_USER_FORM = {
  name: '',
  username: '',
  email: '',
  password: 'password123',
  role: 'staff',
  phone: '',
  address: '',
  status: 'active',
};

export function AdminUsersPage() {
  const { users, addUser, updateUser, toggleUserStatus, currentUser } = useERP();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toggleTarget, setToggleTarget] = useState(null);
  const [form, setForm] = useState(INITIAL_USER_FORM);
  const [formError, setFormError] = useState('');

  const openAdd = () => {
    setEditing(null);
    setForm(INITIAL_USER_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (user) => {
    setEditing(user);
    setForm({
      name: user.name,
      username: user.username,
      email: user.email,
      password: user.password,
      role: user.role,
      phone: user.phone || '',
      address: user.address || '',
      status: user.status,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim() || !form.email.trim() || !form.username.trim()) {
      setFormError('Name, username, and email are required.');
      return;
    }
    const res = editing ? updateUser(editing.id, form) : addUser(form);
    if (!res.ok) {
      setFormError(res.error);
      return;
    }
    setModalOpen(false);
  };

  const filtered = users.filter((u) => {
    if (roleFilter !== 'All' && u.role !== roleFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        subtitle="Manage Admin, Staff, and Customer sample accounts and role permissions."
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#245C3A] text-white text-sm font-semibold hover:bg-[#1C492E]"
          >
            <Plus className="w-4 h-4" />
            Add Staff / User Account
          </button>
        }
      />

      <div className="rounded-2xl bg-white border border-[#A8BFA0]/50 p-4 shadow-xs flex flex-wrap items-center gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search name, email, or username..." />
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-[#A8BFA0]/80 bg-white text-sm"
        >
          <option value="All">All Roles</option>
          <option value="admin">Admin</option>
          <option value="staff">Staff</option>
          <option value="customer">Customer</option>
        </select>
      </div>

      <div className="rounded-2xl bg-white border border-[#A8BFA0]/50 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF9F3] border-b border-[#E9DCC5] text-xs uppercase tracking-wider text-[#58685D]">
              <tr>
                <th className="py-3 px-4">User ID</th>
                <th className="py-3 px-4">Full Name</th>
                <th className="py-3 px-4">Email / Username</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Created</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FAF9F3]">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-[#FAF9F3]/75">
                  <td className="py-3 px-4 font-bold text-[#245C3A]">{u.id}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#E9DCC5] text-[#245C3A] text-xs font-bold flex items-center justify-center">
                        {u.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-[#29352D]">{u.name}</p>
                        <p className="text-[11px] text-[#58685D]">{u.phone || '—'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-xs font-medium">{u.email}</p>
                    <p className="text-[11px] text-[#58685D]">@{u.username}</p>
                  </td>
                  <td className="py-3 px-4 capitalize">
                    <StatusBadge
                      label={u.role}
                      variant={u.role === 'admin' ? 'green' : u.role === 'staff' ? 'beige' : 'slate'}
                    />
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge
                      label={u.status === 'active' ? 'Active' : 'Inactive'}
                      variant={u.status === 'active' ? 'green' : 'red'}
                    />
                  </td>
                  <td className="py-3 px-4 text-xs text-[#58685D]">{formatDate(u.joinedAt)}</td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(u)}
                      className="p-1.5 rounded-lg text-[#245C3A] hover:bg-[#E9F3EC] mr-1"
                      title="Edit user"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    {currentUser?.id !== u.id && (
                      <button
                        type="button"
                        onClick={() => setToggleTarget(u)}
                        className={`p-1.5 rounded-lg ${
                          u.status === 'active'
                            ? 'text-amber-700 hover:bg-amber-50'
                            : 'text-[#245C3A] hover:bg-[#E9F3EC]'
                        }`}
                        title={u.status === 'active' ? 'Deactivate account' : 'Activate account'}
                      >
                        <Power className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Account: ${editing.name}` : 'Create Sample User Account'}
        subtitle="Demonstration account stored in localStorage."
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
                Full Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Username
              </label>
              <input
                type="text"
                value={form.username}
                onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Role
              </label>
              <select
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm"
              >
                <option value="staff">Staff</option>
                <option value="admin">Admin / Owner</option>
                <option value="customer">Customer</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Demo Password
              </label>
              <input
                type="text"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Phone
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm"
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
              {editing ? 'Update Account' : 'Create Account'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        onConfirm={() => toggleTarget && toggleUserStatus(toggleTarget.id)}
        title={
          toggleTarget?.status === 'active' ? 'Deactivate User Account' : 'Activate User Account'
        }
        message={`Are you sure you want to ${
          toggleTarget?.status === 'active' ? 'deactivate' : 'activate'
        } ${toggleTarget?.name}'s demo account?`}
        confirmLabel={toggleTarget?.status === 'active' ? 'Deactivate' : 'Activate'}
        tone={toggleTarget?.status === 'active' ? 'danger' : 'primary'}
      />
    </div>
  );
}
