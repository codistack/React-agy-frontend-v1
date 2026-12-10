import React from 'react';
import type { InvoiceDto } from '../../types';
import { Calendar, Edit2, FileText, User } from 'lucide-react';
import { Modal, ModalHeader, ModalFooter } from '../ui/Modal';
import InvoiceStatusBadge from './InvoiceStatusBadge';
import { formatCurrency, formatDate } from './invoiceHelpers';

interface InvoiceDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: InvoiceDto | null;
  isAdmin: boolean;
  onEdit?: (invoice: InvoiceDto) => void;
}

const InvoiceDetailModal: React.FC<InvoiceDetailModalProps> = ({
  isOpen,
  onClose,
  invoice,
  isAdmin,
  onEdit,
}) => {
  if (!invoice) return null;

  const items = invoice.items ?? [];

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <ModalHeader>
        <div className="flex items-center gap-2.5 flex-wrap">
          <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <span className="font-mono">{invoice.invoiceNumber}</span>
          <InvoiceStatusBadge status={invoice.status} />
        </div>
      </ModalHeader>

      <div className="space-y-5 text-left">
        {/* Metadata Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-white/5">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              Cliente
            </span>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {invoice.customerName || `Cliente #${invoice.customerId}`}
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              Fechas
            </span>
            <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              Emisión: <span className="font-semibold">{formatDate(invoice.issueDate)}</span> · Vencimiento:{' '}
              <span className="font-semibold">{formatDate(invoice.dueDate)}</span>
            </p>
          </div>

          {invoice.description && (
            <div className="sm:col-span-2 space-y-1 pt-2 border-t border-slate-200/70 dark:border-white/5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Descripción
              </span>
              <p className="text-sm text-slate-700 dark:text-slate-300">{invoice.description}</p>
            </div>
          )}
        </div>

        {/* Line Items Table */}
        <div className="rounded-xl border border-slate-200 dark:border-white/5 overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-100 dark:bg-slate-950/30 border-b border-slate-200 dark:border-white/5 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Detalle de Ítems ({items.length})
            </h3>
          </div>

          {items.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
              Esta factura no tiene líneas de detalle registradas.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    <th scope="col" className="px-4 py-2.5">Descripción</th>
                    <th scope="col" className="px-4 py-2.5 text-right">Cant.</th>
                    <th scope="col" className="px-4 py-2.5 text-right">Precio Unit.</th>
                    <th scope="col" className="px-4 py-2.5 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/5 text-sm">
                  {items.map((item, index) => {
                    const rowSubtotal = item.subtotal ?? item.quantity * item.unitPrice;
                    return (
                      <tr key={item.id ?? index} className="hover:bg-slate-50 dark:hover:bg-white/2">
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-200 font-medium">
                          {item.description}
                        </td>
                        <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-300 tabular-nums">
                          {item.quantity}
                        </td>
                        <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-300 tabular-nums">
                          {formatCurrency(item.unitPrice)}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-800 dark:text-white tabular-nums">
                          {formatCurrency(rowSubtotal)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Total Summary */}
        <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-indigo-500/8 dark:bg-indigo-500/10 border border-indigo-500/20">
          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Total Factura</span>
          <span className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400 tabular-nums">
            {formatCurrency(invoice.total)}
          </span>
        </div>
      </div>

      <ModalFooter>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 text-sm font-semibold transition-colors cursor-pointer"
        >
          Cerrar
        </button>
        {isAdmin && onEdit && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(invoice);
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/20 transition-colors cursor-pointer"
          >
            <Edit2 className="w-4 h-4" aria-hidden="true" />
            Editar Factura
          </button>
        )}
      </ModalFooter>
    </Modal>
  );
};

export default InvoiceDetailModal;
