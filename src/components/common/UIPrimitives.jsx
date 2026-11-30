import React from 'react';
import { AlertTriangle, CheckCircle2, Info, Search, X, XCircle } from 'lucide-react';

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
      <div>
        <h1 className="text-2xl font-bold text-[#29352D] tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-[#58685D] mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function StatCard({ title, value, subtitle, icon: Icon, tone = 'default', onClick }) {
  const toneStyles = {
    default: 'bg-white border-[#A8BFA0]/45',
    forest: 'bg-[#245C3A] text-[#FAF9F3] border-[#245C3A]',
    sage: 'bg-[#EBF2E8] border-[#A8BFA0]/70',
    beige: 'bg-[#E9DCC5]/55 border-[#D6AE55]/50',
    warning: 'bg-amber-50 border-amber-200',
  };

  const isDark = tone === 'forest';
  const iconBoxStyles = isDark
    ? 'bg-[#FAF9F3]/15 text-[#D6AE55]'
    : tone === 'warning'
      ? 'bg-amber-100 text-amber-700'
      : 'bg-[#E9DCC5]/70 text-[#245C3A]';

  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`text-left rounded-2xl border p-5 shadow-xs transition-all duration-150 ${
        toneStyles[tone] || toneStyles.default
      } ${onClick ? 'hover:shadow-md hover:-translate-y-0.5 cursor-pointer w-full' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-[#E9DCC5]' : 'text-[#58685D]'}`}>
            {title}
          </p>
          <p className={`mt-2 text-2xl font-bold tracking-tight truncate ${isDark ? 'text-white' : 'text-[#29352D]'}`}>
            {value}
          </p>
          {subtitle && (
            <p className={`mt-1 text-xs ${isDark ? 'text-[#E9DCC5]/90' : 'text-[#58685D]'}`}>
              {subtitle}
            </p>
          )}
        </div>
        {Icon && (
          <div className={`p-2.5 rounded-xl shrink-0 ${iconBoxStyles}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </Tag>
  );
}

export function StatusBadge({ label, variant = 'green' }) {
  const styles = {
    green: 'bg-[#E9F3EC] text-[#245C3A] border-[#A8BFA0]',
    amber: 'bg-amber-100 text-amber-800 border-amber-200',
    red: 'bg-red-100 text-red-800 border-red-200',
    beige: 'bg-[#E9DCC5] text-[#29352D] border-[#D6AE55]/50',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        styles[variant] || styles.green
      }`}
    >
      {label}
    </span>
  );
}

export function Modal({ open, onClose, title, subtitle, children, maxWidth = 'max-w-lg' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#29352D]/45 backdrop-blur-[1px]">
      <div
        className={`w-full ${maxWidth} rounded-2xl bg-[#FAF9F3] border border-[#A8BFA0]/60 shadow-xl overflow-hidden max-h-[90vh] flex flex-col`}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 bg-white border-b border-[#A8BFA0]/40">
          <div>
            <h2 className="text-lg font-bold text-[#29352D]">{title}</h2>
            {subtitle && <p className="text-xs text-[#58685D] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#58685D] hover:bg-[#E9DCC5]/60 hover:text-[#29352D] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmLabel = 'Confirm',
  tone = 'danger',
}) {
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
      <div className="space-y-5">
        <p className="text-sm text-[#29352D] leading-relaxed">{message}</p>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#A8BFA0] bg-white text-sm font-semibold text-[#29352D] hover:bg-[#E9DCC5]/40 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-4 py-2 rounded-xl text-sm font-semibold text-white transition-colors ${
              tone === 'danger'
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-[#245C3A] hover:bg-[#1C492E]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#A8BFA0] bg-white/80 py-12 px-6 text-center">
      {Icon && (
        <div className="mx-auto w-12 h-12 rounded-2xl bg-[#E9DCC5]/60 text-[#245C3A] flex items-center justify-center mb-3">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-base font-bold text-[#29352D]">{title}</h3>
      {description && <p className="text-sm text-[#58685D] mt-1 max-w-md mx-auto">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = 'Search records...' }) {
  return (
    <div className="relative flex-1 min-w-[200px]">
      <Search className="w-4 h-4 text-[#58685D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#A8BFA0]/80 bg-white text-sm text-[#29352D] placeholder:text-[#7A8A7E] focus:outline-none focus:ring-2 focus:ring-[#4F8A55]/40 focus:border-[#4F8A55]"
      />
    </div>
  );
}

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  const styles = {
    success: {
      wrap: 'bg-[#245C3A] text-white border-[#4F8A55]',
      Icon: CheckCircle2,
    },
    warning: {
      wrap: 'bg-amber-50 text-amber-900 border-amber-300',
      Icon: AlertTriangle,
    },
    error: {
      wrap: 'bg-red-600 text-white border-red-700',
      Icon: XCircle,
    },
    info: {
      wrap: 'bg-white text-[#29352D] border-[#A8BFA0]',
      Icon: Info,
    },
  };

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        const cfg = styles[toast.type] || styles.success;
        const Icon = cfg.Icon;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border px-4 py-3 shadow-lg text-sm font-medium ${cfg.wrap}`}
          >
            <Icon className="w-4 h-4 mt-0.5 shrink-0" />
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="opacity-75 hover:opacity-100"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
