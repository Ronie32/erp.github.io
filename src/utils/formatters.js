export function formatCurrency(value) {
  const num = Number(value || 0);
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatNumber(value) {
  return new Intl.NumberFormat('en-PH').format(Number(value || 0));
}

export function toLocalDateString(dateInput = new Date()) {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const d = new Date(dateString.length === 10 ? `${dateString}T00:00:00` : dateString);
  if (Number.isNaN(d.getTime())) return dateString;
  return d.toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateString) {
  if (!dateString) return '—';
  const d = new Date(dateString.length === 10 ? `${dateString}T09:00:00` : dateString);
  if (Number.isNaN(d.getTime())) return dateString;
  return d.toLocaleString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getStockStatus(availableQty, minStockLevel) {
  const qty = Number(availableQty ?? 0);
  const min = Number(minStockLevel ?? 0);
  if (qty <= 0) {
    return { label: 'Out of Stock', key: 'out', colorClass: 'bg-red-100 text-red-800 border-red-200' };
  }
  if (qty <= min) {
    return { label: 'Low Stock', key: 'low', colorClass: 'bg-amber-100 text-amber-800 border-amber-200' };
  }
  return { label: 'In Stock', key: 'ok', colorClass: 'bg-[#E9F3EC] text-[#245C3A] border-[#A8BFA0]' };
}

export function formatUnitLabel(unit, qty = 1) {
  if (unit === 'kilogram') {
    return qty === 1 ? 'kg' : 'kg';
  }
  return qty === 1 ? 'bag (25kg)' : 'bags (25kg)';
}
