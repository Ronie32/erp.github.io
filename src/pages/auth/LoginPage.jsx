import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Info, Lock, Mail, ShieldCheck, Store, UserCheck } from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { Logo } from '../../components/common/Logo';

const DEMO_ACCOUNTS = [
  {
    role: 'Admin / Owner',
    email: 'admin@arcrricestore.com',
    password: 'password123',
    desc: 'Full ERP access: Financials, Expenses, Inventory, Reports & Users',
    icon: ShieldCheck,
    tone: 'border-[#245C3A]/35 bg-[#E9F3EC]/70',
  },
  {
    role: 'Store Staff',
    email: 'staff@arcrricestore.com',
    password: 'password123',
    desc: 'Operations only: Record Sales (POS), Stock In & Stock Availability',
    icon: UserCheck,
    tone: 'border-[#4F8A55]/35 bg-[#FAF9F3]',
  },
  {
    role: 'Customer',
    email: 'customer@arcrricestore.com',
    password: 'password123',
    desc: 'Storefront: Browse Rice Catalog, Cart & Simulated Orders',
    icon: Store,
    tone: 'border-[#D6AE55]/50 bg-[#E9DCC5]/45',
  },
];

export function LoginPage() {
  const { login } = useERP();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('admin@arcrricestore.com');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const redirectByRole = (role) => {
    if (role === 'admin') navigate('/admin');
    else if (role === 'staff') navigate('/staff');
    else navigate('/');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Please enter your email/username and password.');
      return;
    }
    const res = login(identifier, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    redirectByRole(res.user.role);
  };

  const handleQuickDemo = (account) => {
    setIdentifier(account.email);
    setPassword(account.password);
    setError('');
    const res = login(account.email, account.password);
    if (res.ok) redirectByRole(res.user.role);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F3] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left: Login Form */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-[#A8BFA0]/60 shadow-sm p-6 sm:p-9 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-8">
              <Logo size="md" showTagline />
              <Link
                to="/"
                className="text-xs font-semibold text-[#245C3A] hover:underline"
              >
                Visit Storefront →
              </Link>
            </div>

            <div className="mb-6">
              <h1 className="text-2xl font-bold text-[#29352D]">Sign in to ARCR RICE ERP</h1>
              <p className="text-sm text-[#58685D] mt-1">
                Access Financial Management, Inventory Control, or the Customer Storefront.
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#29352D] mb-1.5">
                  Email or Username
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#58685D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. admin@arcrricestore.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#A8BFA0] bg-[#FAF9F3] text-sm text-[#29352D] focus:outline-none focus:ring-2 focus:ring-[#4F8A55]/40 focus:border-[#245C3A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#29352D] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#58685D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter demo password"
                    className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-[#A8BFA0] bg-[#FAF9F3] text-sm text-[#29352D] focus:outline-none focus:ring-2 focus:ring-[#4F8A55]/40 focus:border-[#245C3A]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#58685D] hover:text-[#29352D]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-[#245C3A] hover:bg-[#1C492E] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-xs"
              >
                <span>Login to System</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="mt-6 pt-5 border-t border-[#E9DCC5] flex items-start gap-2.5 text-xs text-[#58685D]">
            <Info className="w-4 h-4 text-[#4F8A55] shrink-0 mt-0.5" />
            <p>
              <strong>Academic Simulation Notice:</strong> This is a static front-end ERP prototype using simulated authentication and <code className="px-1 py-0.5 rounded bg-[#E9DCC5]/60">localStorage</code> persistence—not a production security server.
            </p>
          </div>
        </div>

        {/* Right: Demo Account Information */}
        <div className="lg:col-span-6 rounded-3xl bg-[#245C3A] text-[#FAF9F3] p-6 sm:p-9 flex flex-col justify-between shadow-sm">
          <div>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#D6AE55] text-[#29352D] mb-4">
              Demonstration Credentials Only
            </span>
            <h2 className="text-2xl font-bold tracking-tight">Role-Based ERP Demo Accounts</h2>
            <p className="text-sm text-[#E9DCC5] mt-1.5 leading-relaxed">
              Select any demonstration account below to sign in directly or pre-fill the login form and inspect each user role’s tailored interface.
            </p>

            <div className="mt-6 space-y-3.5">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.icon;
                return (
                  <div
                    key={acc.email}
                    className="rounded-2xl bg-white text-[#29352D] p-4 border border-[#A8BFA0]/50 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="p-2.5 rounded-xl bg-[#E9F3EC] text-[#245C3A] shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-[#245C3A]">{acc.role}</h3>
                          <p className="text-xs text-[#58685D] mt-0.5">{acc.desc}</p>
                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                            <span>
                              <strong className="text-[#29352D]">Email:</strong>{' '}
                              <code className="bg-[#FAF9F3] px-1.5 py-0.5 rounded border border-[#E9DCC5]">
                                {acc.email}
                              </code>
                            </span>
                            <span>
                              <strong className="text-[#29352D]">Password:</strong>{' '}
                              <code className="bg-[#FAF9F3] px-1.5 py-0.5 rounded border border-[#E9DCC5]">
                                {acc.password}
                              </code>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIdentifier(acc.email);
                          setPassword(acc.password);
                          setError('');
                        }}
                        className="px-3 py-1.5 rounded-lg border border-[#A8BFA0] text-xs font-semibold text-[#245C3A] hover:bg-[#FAF9F3]"
                      >
                        Fill Form
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickDemo(acc)}
                        className="px-3.5 py-1.5 rounded-lg bg-[#4F8A55] hover:bg-[#245C3A] text-white text-xs font-semibold transition-colors"
                      >
                        Demo Login →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/15 text-xs text-[#E9DCC5] flex items-center justify-between">
            <span>ARCR RICE Store • ERP Implementation Simulation</span>
            <span>PHP (₱) Currency</span>
          </div>
        </div>
      </div>
    </div>
  );
}
