import React from 'react';
import type { InvoiceDto } from '../../types';
import { FileText } from 'lucide-react';
import InvoiceTableRow from './InvoiceTableRow';

interface InvoiceTableProps {
  invoices: InvoiceDto[];
  isAdmin: boolean;
  showCustomerColumn?: boolean;
  onView: (invoice: InvoiceDto) => void;
  onEdit: (invoice: InvoiceDto) => void;
  onDelete: (id: number) => void;
}

const InvoiceTable: React.FC<InvoiceTableProps> = ({
  invoices,
  isAdmin,
  showCustomerColumn = true,
  onView,
  onEdit,
  onDelete,
}) => {
  if (invoices.length === 0) {
    return (
      <div className="p-12 text-center space-y-3">
        <FileText className="w-12 h-12 text-slate-400 dark:text-slate-600 mx-auto" aria-hidden="true" />
        <h2 className="text-lg font-bold text-slate-700 dark:text-slate-300">No se encontraron facturas</h2>
        <p className="text-slate-500 dark:text-slate-500 text-sm max-w-sm mx-auto">
          {isAdmin
            ? 'Intenta cambiar los filtros o haz clic en "Nueva Factura" para emitir una.'
            : 'Este cliente o búsqueda no tiene facturas registradas por el momento.'}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 dark:border-white/5 bg-slate-100 dark:bg-slate-950/20">
            <th scope="col" className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Factura
            </th>
            {showCustomerColumn && (
              <th scope="col" className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Cliente
              </th>
            )}
            <th scope="col" className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Fechas
            </th>
            <th scope="col" className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Líneas
            </th>
            <th scope="col" className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total
            </th>
            <th scope="col" className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Estado
            </th>
            <th scope="col" className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-right">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-white/5">
          {invoices.map((invoice) => (
            <InvoiceTableRow
              key={invoice.id}
              invoice={invoice}
              isAdmin={isAdmin}
              showCustomerColumn={showCustomerColumn}
              onView={onView}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default InvoiceTable;
