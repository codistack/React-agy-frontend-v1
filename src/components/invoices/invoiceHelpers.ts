import type { InvoiceStatus } from '../../types';

export const INVOICE_STATUS_META: Record<
  InvoiceStatus,
  { label: string; badgeClass: string }
> = {
  PENDING: {
    label: 'Pendiente',
    badgeClass:
      'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  },
  PAID: {
    label: 'Pagada',
    badgeClass:
      'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  },
  OVERDUE: {
    label: 'Vencida',
    badgeClass:
      'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  },
  CANCELLED: {
    label: 'Anulada',
    badgeClass:
      'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
  },
};

const currencyFormatter = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
});

export function formatCurrency(amount?: number | null): string {
  return currencyFormatter.format(amount ?? 0);
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const [year, month, day] = dateStr.split('-');
  if (!year || !month || !day) return dateStr;
  return `${day}/${month}/${year}`;
}
