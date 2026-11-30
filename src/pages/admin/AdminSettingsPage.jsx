import React, { useState } from 'react';
import { RotateCcw, Save, Settings as SettingsIcon, User } from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { ConfirmDialog, PageHeader } from '../../components/common/UIPrimitives';

export function AdminSettingsPage() {
  const { settings, updateSettings, currentUser, updateProfile, resetDemoData } = useERP();

  const [storeForm, setStoreForm] = useState({ ...settings });
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    address: currentUser?.address || '',
  });
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveStore = (e) => {
    e.preventDefault();
    updateSettings(storeForm);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (currentUser) {
      updateProfile(currentUser.id, profileForm);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Store Settings & Admin Profile"
        subtitle="Configure ARCR RICE Store details, owner profile, and demo data reset."
        actions={
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-sm font-semibold hover:bg-amber-100"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Demo Data
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleSaveStore}
          className="rounded-2xl bg-white border border-[#A8BFA0]/55 p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2 text-[#245C3A]">
            <SettingsIcon className="w-5 h-5" />
            <h2 className="text-base font-bold">Store Information</h2>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Store Name
            </label>
            <input
              type="text"
              value={storeForm.storeName}
              onChange={(e) => setStoreForm((f) => ({ ...f, storeName: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Tagline
            </label>
            <input
              type="text"
              value={storeForm.tagline}
              onChange={(e) => setStoreForm((f) => ({ ...f, tagline: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Store Address
            </label>
            <input
              type="text"
              value={storeForm.address}
              onChange={(e) => setStoreForm((f) => ({ ...f, address: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Contact Phone
              </label>
              <input
                type="text"
                value={storeForm.phone}
                onChange={(e) => setStoreForm((f) => ({ ...f, phone: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Contact Email
              </label>
              <input
                type="email"
                value={storeForm.email}
                onChange={(e) => setStoreForm((f) => ({ ...f, email: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Business Hours
            </label>
            <input
              type="text"
              value={storeForm.businessHours}
              onChange={(e) => setStoreForm((f) => ({ ...f, businessHours: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] text-sm"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#245C3A] text-white text-sm font-semibold hover:bg-[#1C492E]"
          >
            <Save className="w-4 h-4" />
            Save Store Settings
          </button>
        </form>

        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl bg-white border border-[#A8BFA0]/55 p-6 shadow-xs space-y-4 self-start"
        >
          <div className="flex items-center gap-2 text-[#245C3A]">
            <User className="w-5 h-5" />
            <h2 className="text-base font-bold">Owner / Admin Profile</h2>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={profileForm.name}
              onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Email (Demo Login)
            </label>
            <input
              type="text"
              value={currentUser?.email || ''}
              disabled
              className="w-full px-3.5 py-2 rounded-xl border border-[#E9DCC5] bg-[#FAF9F3] text-sm text-[#58685D]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Phone Number
            </label>
            <input
              type="text"
              value={profileForm.phone}
              onChange={(e) => setProfileForm((f) => ({ ...f, phone: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Address
            </label>
            <input
              type="text"
              value={profileForm.address}
              onChange={(e) => setProfileForm((f) => ({ ...f, address: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-[#A8BFA0] text-sm"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4F8A55] text-white text-sm font-semibold hover:bg-[#245C3A]"
          >
            <Save className="w-4 h-4" />
            Update Profile
          </button>
        </form>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={resetDemoData}
        title="Reset ERP Demo Data"
        message="This will restore all rice products, sales records, expenses, stock movements, and orders back to the initial demonstration dataset. Continue?"
        confirmLabel="Reset Demo Data"
        tone="primary"
      />
    </div>
  );
}
