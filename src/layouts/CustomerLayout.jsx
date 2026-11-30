import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Menu, ShoppingCart, User, X } from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { Logo } from '../components/common/Logo';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/products', label: 'Our Products' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
  { to: '/orders', label: 'My Orders' },
];

export function CustomerLayout() {
  const { cart, currentUser, logout, settings } = useERP();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + Number(item.quantity), 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F3] text-[#29352D]">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#A8BFA0]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <Logo size="md" />
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E9F3EC] text-[#245C3A] font-semibold'
                      : 'text-[#29352D] hover:bg-[#E9DCC5]/45 hover:text-[#245C3A]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            {(currentUser?.role === 'admin' || currentUser?.role === 'staff') && (
              <Link
                to={currentUser.role === 'admin' ? '/admin' : '/staff'}
                className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#E9DCC5] text-[#245C3A] hover:bg-[#D6AE55]/40 transition-colors"
              >
                Back to {currentUser.role === 'admin' ? 'Admin' : 'Staff'} ERP
              </Link>
            )}

            <Link
              to="/cart"
              className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#A8BFA0]/70 bg-[#FAF9F3] text-sm font-semibold text-[#245C3A] hover:bg-[#E9DCC5]/50 transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[11px] font-bold bg-[#245C3A] text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {currentUser ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to={
                    currentUser.role === 'customer'
                      ? '/profile'
                      : currentUser.role === 'admin'
                        ? '/admin/settings'
                        : '/staff/profile'
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#E9F3EC] text-[#245C3A] text-xs font-semibold hover:bg-[#A8BFA0]/40"
                >
                  <User className="w-4 h-4" />
                  <span className="max-w-[110px] truncate">{currentUser.name.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                  className="p-2 rounded-xl border border-[#A8BFA0]/60 text-[#58685D] hover:text-red-600 hover:bg-red-50 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center px-4 py-2 rounded-xl bg-[#245C3A] text-white text-sm font-semibold hover:bg-[#1C492E] transition-colors shadow-xs"
              >
                Login
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden p-2 rounded-xl border border-[#A8BFA0]/70 text-[#245C3A]"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-[#A8BFA0]/40 bg-white px-4 py-3 space-y-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-xl text-sm font-medium ${
                    isActive ? 'bg-[#E9F3EC] text-[#245C3A] font-semibold' : 'text-[#29352D]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2 border-t border-[#E9DCC5] flex items-center justify-between">
              {currentUser ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="text-sm font-semibold text-[#245C3A]"
                  >
                    {currentUser.name}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      logout();
                      navigate('/login');
                    }}
                    className="text-sm font-semibold text-red-600"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2 rounded-xl bg-[#245C3A] text-white text-sm font-semibold"
                >
                  Login / Demo Accounts
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-[#245C3A] text-[#FAF9F3] mt-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <Logo size="md" light showTagline />
            <p className="text-xs text-[#E9DCC5] leading-relaxed max-w-sm">
              Your trusted community rice store offering freshly milled Filipino rice varieties. Built as an academic ERP Implementation Simulation prototype.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#D6AE55] uppercase tracking-wider mb-3">
              Store Navigation
            </h3>
            <ul className="space-y-2 text-sm text-[#FAF9F3]/90">
              <li><Link to="/" className="hover:text-[#D6AE55]">Home</Link></li>
              <li><Link to="/products" className="hover:text-[#D6AE55]">Our Rice Products</Link></li>
              <li><Link to="/orders" className="hover:text-[#D6AE55]">My Orders</Link></li>
              <li><Link to="/login" className="hover:text-[#D6AE55]">ERP Login Portal</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#D6AE55] uppercase tracking-wider mb-3">
              Store Information
            </h3>
            <p className="text-sm text-[#FAF9F3]/90">{settings.address}</p>
            <p className="text-sm text-[#FAF9F3]/90 mt-1">{settings.phone}</p>
            <p className="text-xs text-[#A8BFA0] mt-2">{settings.businessHours}</p>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 px-4 text-center text-xs text-[#E9DCC5]/80">
          © {new Date().getFullYear()} {settings.storeName} • Academic Front-End ERP Prototype (Sample Data Only)
        </div>
      </footer>
    </div>
  );
}
