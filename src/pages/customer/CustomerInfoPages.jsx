import React, { useState } from 'react';
import { Clock, Mail, MapPin, Phone, Save, Sprout, User } from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { StatusBadge } from '../../components/common/UIPrimitives';

export function AboutPage() {
  const { settings } = useERP();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="rounded-3xl bg-white border border-[#A8BFA0]/60 p-8 shadow-xs space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E9F3EC] text-[#245C3A] text-xs font-semibold">
          <Sprout className="w-3.5 h-3.5" />
          About {settings.storeName}
        </span>
        <h1 className="text-3xl font-bold text-[#245C3A]">
          Modernizing a Traditional Filipino Rice Store
        </h1>
        <p className="text-sm sm:text-base text-[#29352D] leading-relaxed">
          {settings.storeName} began as a family-operated community rice store serving households, sari-sari stores, and neighborhood eateries. Through our ERP Implementation Simulation project, daily operations—once recorded in paper logbooks—are unified into a clear, reliable digital system covering <strong>Financial Management</strong> and <strong>Inventory Management</strong>.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
          <div className="p-4 rounded-2xl bg-[#FAF9F3] border border-[#E9DCC5]">
            <h2 className="text-sm font-bold text-[#245C3A]">Financial Clarity</h2>
            <p className="text-xs text-[#58685D] mt-1">
              Every walk-in sale, customer order, and operating expense is tracked to compute accurate daily, weekly, and monthly net income.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#FAF9F3] border border-[#E9DCC5]">
            <h2 className="text-sm font-bold text-[#245C3A]">Proactive Stock Control</h2>
            <p className="text-xs text-[#58685D] mt-1">
              Incoming deliveries increase warehouse stock, sales automatically deduct available quantities, and low-stock alerts prevent unexpected stockouts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { settings, notify } = useERP();
  const [msgForm, setMsgForm] = useState({ name: '', email: '', message: '' });

  const handleSend = (e) => {
    e.preventDefault();
    notify('Inquiry recorded for demonstration! Our store team will respond shortly.');
    setMsgForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
      <div className="md:col-span-5 rounded-3xl bg-[#245C3A] text-[#FAF9F3] p-7 space-y-5">
        <h1 className="text-2xl font-bold">Visit or Contact Us</h1>
        <p className="text-sm text-[#E9DCC5]">
          Have questions about bulk sack pricing, rice varieties, or store pickup? Reach out anytime.
        </p>
        <div className="space-y-4 text-sm pt-2">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#D6AE55] shrink-0" />
            <span>{settings.address}</span>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-[#D6AE55] shrink-0" />
            <span>{settings.phone}</span>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-[#D6AE55] shrink-0" />
            <span>{settings.email}</span>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-[#D6AE55] shrink-0" />
            <span>{settings.businessHours}</span>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSend}
        className="md:col-span-7 rounded-3xl bg-white border border-[#A8BFA0]/60 p-7 shadow-xs space-y-4"
      >
        <h2 className="text-xl font-bold text-[#29352D]">Send a Store Inquiry (Demo)</h2>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Your Name</label>
          <input
            type="text"
            value={msgForm.name}
            onChange={(e) => setMsgForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] text-sm"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Email</label>
          <input
            type="email"
            value={msgForm.email}
            onChange={(e) => setMsgForm((f) => ({ ...f, email: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] text-sm"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Message</label>
          <textarea
            rows="4"
            value={msgForm.message}
            onChange={(e) => setMsgForm((f) => ({ ...f, message: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#A8BFA0] text-sm"
            required
          />
        </div>
        <button
          type="submit"
          className="px-6 py-2.5 rounded-xl bg-[#245C3A] text-white text-sm font-semibold hover:bg-[#1C492E]"
        >
          Send Message
        </button>
      </form>
    </div>
  );
}

export function CustomerProfilePage() {
  const { currentUser, updateProfile } = useERP();
  const [form, setForm] = useState({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    address: currentUser?.address || '',
  });

  if (!currentUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14 text-center">
        <p className="text-sm text-[#58685D]">Please log in to view your customer profile.</p>
      </div>
    );
  }

  const handleSave = (e) => {
    e.preventDefault();
    updateProfile(currentUser.id, form);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <form
        onSubmit={handleSave}
        className="rounded-3xl bg-white border border-[#A8BFA0]/60 p-6 sm:p-8 shadow-xs space-y-4"
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#E9DCC5]">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#E9F3EC] text-[#245C3A] flex items-center justify-center">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#29352D]">My Customer Profile</h1>
              <p className="text-xs text-[#58685D]">{currentUser.email}</p>
            </div>
          </div>
          <StatusBadge label={currentUser.role} variant="green" />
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
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Phone</label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
            Default Delivery Address
          </label>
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
