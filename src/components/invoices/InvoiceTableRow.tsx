import React from 'react';
import type { InvoiceDto } from '../../types';
import { Calendar, Edit2, Eye, FileText, Trash2, User } from 'lucide-react';
import InvoiceStatusBadge from './InvoiceStatusBadge';
import { formatCurrency, formatDate } from './invoiceHelpers';

interface InvoiceTableRowProps {
  invoice: InvoiceDto;
  isAdmin: boolean;
  showCustomerColumn?: boolean;
  onView: (invoice: InvoiceDto) => void;
  onEdit: (invoice: InvoiceDto) => void;
  onDelete: (id: number) => void;
}

const ACTION_BUTTON_CLASS =
  'p-2 rounded-lg border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/2 text-slate-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500';

const InvoiceTableRow: React.FC<InvoiceTableRowProps> = ({
  invoice,
  isAdmin,
  showCustomerColumn = true,
  onView,
  onEdit,
  onDelete,
}) => {
  const itemCount = invoice.items?.length ?? 0;

  return (
    <tr className="hover:bg-slate-100/50 dark:hover:bg-white/2 transition-colors">
      <td className="px-6 py-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold font-mono text-slate-800 dark:text-slate-200">
              {invoice.invoiceNumber}
            </div>
            <div
              className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[240px]"
              title={invoice.description || 'Sin descripción'}
            >
              {invoice.description || 'Sin descripción'}
            </div>
          </div>
        </div>
      </td>

      {showCustomerColumn && (
        <td className="px-6 py-4">
          <div className="text-sm text-slate-700 dark:text-slate-300 flex items-center gap-1.5 min-w-0">
            <User className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true" />
            <span className="truncate max-w-[180px]" title={invoice.customerName}>
              {invoice.customerName || `Cliente #${invoice.customerId}`}
            </span>
          </div>
        </td>
      )}

      <td className="px-6 py-4">
        <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 tabular-nums">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true" />
            <span>Emisión: {formatDate(invoice.issueDate)}</span>
          </div>
          {invoice.dueDate && (
            <div className="text-slate-500 dark:text-slate-500 pl-5">
              Vence: {formatDate(invoice.dueDate)}
            </div>
          )}
        </div>
      </td>

      <td className="px-6 py-4">
        <span className="text-xs font-semibold px-2 py-1 rounded-lg bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 tabular-nums">
          {itemCount} {itemCount === 1 ? 'ítem' : 'ítems'}
        </span>
      </td>

      <td className="px-6 py-4">
        <span className="text-sm font-bold text-slate-800 dark:text-white tabular-nums">
          {formatCurrency(invoice.total)}
        </span>
      </td>

      <td className="px-6 py-4">
        <InvoiceStatusBadge status={invoice.status} />
      </td>

      <td className="px-6 py-4">
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => onView(invoice)}
            className={`${ACTION_BUTTON_CLASS} hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-400`}
            title="Ver factura y sus ítems"
            aria-label={`Ver detalle de factura ${invoice.invoiceNumber}`}
          >
            <Eye className="w-4 h-4" aria-hidden="true" />
          </button>

          {isAdmin && (
            <>
              <button
                type="button"
                onClick={() => onEdit(invoice)}
                className={`${ACTION_BUTTON_CLASS} hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-400`}
                title="Editar factura"
                aria-label={`Editar factura ${invoice.invoiceNumber}`}
              >
                <Edit2 className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => invoice.id && onDelete(invoice.id)}
                className={`${ACTION_BUTTON_CLASS} hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400`}
                title="Eliminar factura"
                aria-label={`Eliminar factura ${invoice.invoiceNumber}`}
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
};

export default React.memo(InvoiceTableRow);
