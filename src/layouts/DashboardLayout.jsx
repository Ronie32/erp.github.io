import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowUpCircle,
  BarChart3,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  DollarSign,
  FileBarChart2,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Receipt,
  Settings,
  ShoppingBag,
  Store,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { Logo } from '../components/common/Logo';

const ADMIN_NAV = [
  { type: 'link', to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  {
    type: 'group',
    label: 'Financial Management',
    icon: Wallet,
    children: [
      { to: '/admin/financial/sales', label: 'Sales Records', icon: Receipt },
      { to: '/admin/financial/expenses', label: 'Expense Records', icon: DollarSign },
      { to: '/admin/financial/income-summary', label: 'Income Summary', icon: BarChart3 },
      { to: '/admin/financial/reports', label: 'Financial Reports', icon: FileBarChart2 },
    ],
  },
  {
    type: 'group',
    label: 'Inventory Management',
    icon: Package,
    children: [
      { to: '/admin/inventory/products', label: 'Rice Products', icon: ShoppingBag },
      { to: '/admin/inventory/stock-in', label: 'Stock In', icon: ArrowDownCircle },
      { to: '/admin/inventory/stock-out', label: 'Stock Out', icon: ArrowUpCircle },
      { to: '/admin/inventory/monitoring', label: 'Stock Monitoring', icon: ClipboardList },
      { to: '/admin/inventory/low-stock', label: 'Low Stock Alerts', icon: AlertTriangle, badgeKey: 'lowStock' },
      { to: '/admin/inventory/transactions', label: 'Transaction History', icon: History },
    ],
  },
  { type: 'link', to: '/admin/reports', label: 'Reports', icon: FileBarChart2 },
  { type: 'link', to: '/admin/users', label: 'User Management', icon: Users },
  { type: 'link', to: '/admin/settings', label: 'Settings', icon: Settings },
];

const STAFF_NAV = [
  { type: 'link', to: '/staff', label: 'Dashboard', icon: LayoutDashboard, end: true },
  {
    type: 'group',
    label: 'Sales Management',
    icon: Receipt,
    children: [
      { to: '/staff/sales/new', label: 'Record New Sale', icon: ShoppingBag },
      { to: '/staff/sales/history', label: 'Sales History', icon: History },
    ],
  },
  {
    type: 'group',
    label: 'Inventory',
    icon: Package,
    children: [
      { to: '/staff/inventory/products', label: 'View Rice Products', icon: ShoppingBag },
      { to: '/staff/inventory/stock-in', label: 'Record Stock In', icon: ArrowDownCircle },
      { to: '/staff/inventory/availability', label: 'View Stock Availability', icon: ClipboardList, badgeKey: 'lowStock' },
    ],
  },
  { type: 'link', to: '/staff/transactions', label: 'Transaction History', icon: History },
  { type: 'link', to: '/staff/profile', label: 'My Profile', icon: UserCheck },
];

export function DashboardLayout({ role }) {
  const { currentUser, logout, lowStockProducts } = useERP();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const navItems = role === 'admin' ? ADMIN_NAV : STAFF_NAV;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = ({ isMobile = false }) => (
    <div className="flex flex-col h-full bg-[#245C3A] text-[#FAF9F3]">
      <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
        {!collapsed || isMobile ? (
          <Link to={role === 'admin' ? '/admin' : '/staff'} onClick={() => setMobileOpen(false)}>
            <Logo size="sm" light showTagline />
          </Link>
        ) : (
          <div className="mx-auto">
            <Logo size="sm" light />
          </div>
        )}
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-[#E9DCC5] hover:bg-white/10"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-[#E9DCC5] hover:bg-white/10 transition-colors"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
        {navItems.map((item) => {
          if (item.type === 'link') {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#D6AE55] text-[#29352D] font-semibold shadow-xs'
                      : 'text-[#FAF9F3]/90 hover:bg-white/10 hover:text-white'
                  }`
                }
                title={collapsed && !isMobile ? item.label : undefined}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          }

          return (
            <div key={item.label} className="space-y-1">
              {(!collapsed || isMobile) && (
                <div className="px-3 pt-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#A8BFA0]">
                  {item.label}
                </div>
              )}
              <div className="space-y-1">
                {item.children.map((child) => {
                  const ChildIcon = child.icon;
                  const showBadge = child.badgeKey === 'lowStock' && lowStockProducts.length > 0;
                  return (
                    <NavLink
                      key={child.to}
                      to={child.to}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-[#D6AE55] text-[#29352D] font-semibold shadow-xs'
                            : 'text-[#FAF9F3]/85 hover:bg-white/10 hover:text-white'
                        }`
                      }
                      title={collapsed && !isMobile ? child.label : undefined}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <ChildIcon className="w-4 h-4 shrink-0" />
                        {(!collapsed || isMobile) && <span className="truncate">{child.label}</span>}
                      </span>
                      {showBadge && (!collapsed || isMobile) && (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-400 text-[#29352D]">
                          {lowStockProducts.length}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-3 border-t border-white/10 space-y-1.5 shrink-0">
        <Link
          to="/"
          className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[#E9DCC5] hover:bg-white/10 transition-colors"
          title="View Customer Storefront"
        >
          <Store className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Customer Storefront</span>}
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-100 hover:bg-red-500/20 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAF9F3] text-[#29352D]">
      {/* Desktop Sidebar */}
      <aside
        className={`no-print hidden lg:block shrink-0 transition-all duration-200 sticky top-0 h-screen ${
          collapsed ? 'w-[74px]' : 'w-68'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 h-full shadow-2xl">
            <SidebarContent isMobile />
          </div>
          <div className="flex-1 bg-[#29352D]/45" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-[#A8BFA0]/45 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#A8BFA0]/60 text-[#245C3A] hover:bg-[#FAF9F3]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2">
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E9F3EC] text-[#245C3A] border border-[#A8BFA0]">
                {role === 'admin' ? 'Admin / Owner Portal' : 'Staff Operations Portal'}
              </span>
              <span className="text-xs text-[#58685D] hidden md:inline">
                Static ERP Prototype • LocalStorage Synced
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Low Stock Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                className="relative p-2 rounded-xl border border-[#A8BFA0]/50 bg-[#FAF9F3] text-[#245C3A] hover:bg-[#E9DCC5]/50 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {lowStockProducts.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {lowStockProducts.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white border border-[#A8BFA0]/60 shadow-xl p-4 z-50">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-bold text-[#29352D]">Stock Notifications</h3>
                    <span className="text-xs font-semibold text-amber-700">
                      {lowStockProducts.length} alert{lowStockProducts.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  {lowStockProducts.length === 0 ? (
                    <p className="text-xs text-[#58685D] py-3">
                      All rice varieties are currently above their minimum stock levels.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {lowStockProducts.map((p) => (
                        <div
                          key={p.id}
                          className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-2"
                        >
                          <div>
                            <p className="text-xs font-bold text-[#29352D]">{p.name}</p>
                            <p className="text-[11px] text-amber-800">
                              Remaining: {p.availableQty} {p.unit === 'kilogram' ? 'kg' : 'bags'} (Min: {p.minStockLevel})
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              navigate(
                                role === 'admin'
                                  ? `/admin/inventory/stock-in?productId=${p.id}`
                                  : `/staff/inventory/stock-in?productId=${p.id}`
                              );
                            }}
                            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#245C3A] text-white hover:bg-[#1C492E]"
                          >
                            Restock
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="mt-3 pt-2 border-t border-[#E9DCC5] text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate(
                          role === 'admin'
                            ? '/admin/inventory/low-stock'
                            : '/staff/inventory/availability'
                        );
                      }}
                      className="text-xs font-semibold text-[#245C3A] hover:underline"
                    >
                      View all stock alerts
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2.5 pl-2.5 pr-3 py-1.5 rounded-xl border border-[#A8BFA0]/50 bg-[#FAF9F3] hover:bg-[#E9DCC5]/45 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-[#245C3A] text-[#FAF9F3] text-xs font-bold flex items-center justify-center">
                  {currentUser?.name?.slice(0, 2).toUpperCase() || 'AR'}
                </div>
                <div className="hidden sm:block text-left leading-tight">
                  <p className="text-xs font-bold text-[#29352D] max-w-[140px] truncate">
                    {currentUser?.name}
                  </p>
                  <p className="text-[11px] text-[#4F8A55] capitalize">{currentUser?.role}</p>
                </div>
                <ChevronDown className="w-4 h-4 text-[#58685D]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-[#A8BFA0]/60 shadow-xl py-2 z-50">
                  <div className="px-4 py-2 border-b border-[#E9DCC5]">
                    <p className="text-xs font-bold text-[#29352D] truncate">{currentUser?.name}</p>
                    <p className="text-[11px] text-[#58685D] truncate">{currentUser?.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate(role === 'admin' ? '/admin/settings' : '/staff/profile');
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-medium text-[#29352D] hover:bg-[#FAF9F3]"
                  >
                    {role === 'admin' ? 'Profile & Settings' : 'My Profile'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      handleLogout();
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
