import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ERPProvider, useERP } from './context/ERPContext';
import { ToastContainer } from './components/common/UIPrimitives';

// Layouts
import { DashboardLayout } from './layouts/DashboardLayout';
import { CustomerLayout } from './layouts/CustomerLayout';

// Auth
import { LoginPage } from './pages/auth/LoginPage';

// Admin pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminSalesPage } from './pages/admin/AdminSalesPage';
import { AdminExpensesPage } from './pages/admin/AdminExpensesPage';
import { AdminIncomeSummaryPage } from './pages/admin/AdminIncomeSummaryPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import {
  AdminStockInPage,
  AdminStockOutPage,
  AdminStockMonitoringPage,
  AdminLowStockPage,
  AdminTransactionsPage,
} from './pages/admin/AdminInventoryOperations';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

// Staff pages
import { StaffDashboard } from './pages/staff/StaffDashboard';
import { StaffNewSalePage, StaffSalesHistoryPage } from './pages/staff/StaffSalesPages';
import {
  StaffProductsPage,
  StaffStockInPage,
  StaffStockAvailabilityPage,
  StaffTransactionsPage,
  StaffProfilePage,
} from './pages/staff/StaffInventoryPages';

// Customer pages
import { CustomerHomePage } from './pages/customer/CustomerHomePage';
import { CustomerCatalogPage, ProductDetailsPage } from './pages/customer/CustomerCatalogPage';
import { ShoppingCartPage, CustomerOrdersPage } from './pages/customer/CustomerCartAndOrders';
import {
  AboutPage,
  ContactPage,
  CustomerProfilePage,
} from './pages/customer/CustomerInfoPages';

// ── Route Guards ──────────────────────────────────────────────────────────────

function RequireRole({ role, children }) {
  const { currentUser } = useERP();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role !== role) {
    if (currentUser.role === 'admin') return <Navigate to="/admin" replace />;
    if (currentUser.role === 'staff') return <Navigate to="/staff" replace />;
    return <Navigate to="/" replace />;
  }
  return children;
}

function RequireAuth({ children }) {
  const { currentUser } = useERP();
  if (!currentUser) return <Navigate to="/login" replace />;
  return children;
}

function RedirectByRole() {
  const { currentUser } = useERP();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role === 'admin') return <Navigate to="/admin" replace />;
  if (currentUser.role === 'staff') return <Navigate to="/staff" replace />;
  return <Navigate to="/" replace />;
}

// ── Toasts overlay (needs context) ───────────────────────────────────────────

function ToastsOverlay() {
  const { toasts, dismissToast } = useERP();
  return <ToastContainer toasts={toasts} onDismiss={dismissToast} />;
}

// ── App Shell ─────────────────────────────────────────────────────────────────

function AppRoutes() {
  return (
    <>
      <ToastsOverlay />
      <Routes>
        {/* ── Public ── */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/role-redirect" element={<RedirectByRole />} />

        {/* ── Admin ── */}
        <Route
          path="/admin"
          element={
            <RequireRole role="admin">
              <DashboardLayout role="admin" />
            </RequireRole>
          }
        >
          <Route index element={<AdminDashboard />} />

          {/* Financial Management */}
          <Route path="financial/sales" element={<AdminSalesPage />} />
          <Route path="financial/expenses" element={<AdminExpensesPage />} />
          <Route path="financial/income-summary" element={<AdminIncomeSummaryPage />} />
          <Route path="financial/reports" element={<AdminReportsPage initialTab="income-summary" />} />

          {/* Inventory Management */}
          <Route path="inventory/products" element={<AdminProductsPage />} />
          <Route path="inventory/stock-in" element={<AdminStockInPage />} />
          <Route path="inventory/stock-out" element={<AdminStockOutPage />} />
          <Route path="inventory/monitoring" element={<AdminStockMonitoringPage />} />
          <Route path="inventory/low-stock" element={<AdminLowStockPage />} />
          <Route path="inventory/transactions" element={<AdminTransactionsPage />} />

          {/* Top-level pages */}
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>

        {/* ── Staff ── */}
        <Route
          path="/staff"
          element={
            <RequireRole role="staff">
              <DashboardLayout role="staff" />
            </RequireRole>
          }
        >
          <Route index element={<StaffDashboard />} />
          <Route path="sales/new" element={<StaffNewSalePage />} />
          <Route path="sales/history" element={<StaffSalesHistoryPage />} />
          <Route path="inventory/products" element={<StaffProductsPage />} />
          <Route path="inventory/stock-in" element={<StaffStockInPage />} />
          <Route path="inventory/availability" element={<StaffStockAvailabilityPage />} />
          <Route path="transactions" element={<StaffTransactionsPage />} />
          <Route path="profile" element={<StaffProfilePage />} />
        </Route>

        {/* ── Customer / Storefront ── */}
        <Route path="/" element={<CustomerLayout />}>
          <Route index element={<CustomerHomePage />} />
          <Route path="products" element={<CustomerCatalogPage />} />
          <Route path="products/:id" element={<ProductDetailsPage />} />
          <Route path="cart" element={<ShoppingCartPage />} />
          <Route
            path="orders"
            element={
              <RequireAuth>
                <CustomerOrdersPage />
              </RequireAuth>
            }
          />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route
            path="profile"
            element={
              <RequireAuth>
                <CustomerProfilePage />
              </RequireAuth>
            }
          />
        </Route>

        {/* ── Catch-all ── */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <ERPProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ERPProvider>
  );
}
