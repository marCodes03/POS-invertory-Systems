/**
 * Format numerical amount to Philippine Peso (₱) string with tabular monospace formatting
 * e.g., 1482.5 -> "₱1,482.50"
 */
export function formatPHP(amount) {
  const num = typeof amount === 'number' ? amount : parseFloat(amount);
  if (isNaN(num)) return '₱0.00';
  
  return '₱' + num.toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Format ISO date string to localized short date (e.g., "Nov 06, 2026")
 */
export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '—';
  
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

/**
 * Format ISO date string to localized datetime (e.g., "Nov 06, 2026, 04:45 PM")
 */
export function formatDateTime(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '—';
  
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Format relative time ago (e.g. "5 minutes ago", "2 hours ago")
 */
export function formatTimeAgo(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '—';
  
  const seconds = Math.floor((new Date() - date) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

/**
 * Calculate statutory VAT breakdown according to Philippine BIR VAT-inclusive standard (ADR-010)
 * Retail prices include statutory 12% VAT.
 * e.g., for Total ₱340.00:
 *   Net Subtotal = ₱303.57
 *   12% VAT = ₱36.43
 *   Gross Total = ₱340.00
 */
export function calculateVat(totalAmount, vatRatePct = 12.0) {
  const total = Math.max(0, parseFloat(totalAmount) || 0);
  const rate = parseFloat(vatRatePct) || 12.0;
  const taxAmount = Math.round((total - (total / (1 + (rate / 100)))) * 100) / 100;
  const netSubtotal = Math.round((total - taxAmount) * 100) / 100;

  return {
    subtotal: netSubtotal,
    taxRatePct: rate,
    taxAmount,
    totalAmount: total,
  };
}

export default {
  formatPHP,
  formatDate,
  formatDateTime,
  formatTimeAgo,
  calculateVat,
};
