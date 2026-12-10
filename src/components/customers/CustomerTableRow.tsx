import React from 'react';
import type { CustomerDto } from '../../types';
import { Edit2, Trash2, Mail, Phone, MapPin, FileText } from 'lucide-react';

interface CustomerTableRowProps {
  customer: CustomerDto;
  isAdmin: boolean;
  onViewInvoices: (customer: CustomerDto) => void;
  onEdit: (customer: CustomerDto) => void;
  onDelete: (id: number) => void;
}

const ACTION_BUTTON_CLASS =
  'p-2 rounded-lg border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/2 text-slate-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500';

const CustomerTableRow: React.FC<CustomerTableRowProps> = ({
  customer,
  isAdmin,
  onViewInvoices,
  onEdit,
  onDelete,
}) => {
  const initials = `${customer.firstName.charAt(0)}${customer.lastName.charAt(0)}`.toUpperCase();

  return (
    <tr className="hover:bg-slate-100/50 dark:hover:bg-white/2 transition-colors">
      <td className="px-6 py-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[200px]" title={`${customer.firstName} ${customer.lastName}`}>
              {customer.firstName} {customer.lastName}
            </div>
            <div className="text-xs text-slate-400 dark:text-slate-500 font-mono tabular-nums">ID: {customer.id}</div>
          </div>
        </div>
      </td>
      <td className="px-6 py-4 space-y-1">
        <div className="text-sm text-slate-700 dark:text-slate-300 flex items-center gap-1.5 min-w-0">
          <Mail className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true" />
          <span className="truncate max-w-[220px]" title={customer.email}>{customer.email}</span>
        </div>
        {customer.phone && (
          <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5 tabular-nums">
            <Phone className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true" />
            <span>{customer.phone}</span>
          </div>
        )}
      </td>
      <td className="px-6 py-4">
        {customer.address ? (
          <div className="text-sm text-slate-700 dark:text-slate-300 flex items-center gap-1.5 min-w-0">
            <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true" />
            <span className="truncate max-w-[220px]" title={customer.address}>{customer.address}</span>
          </div>
        ) : (
          <span className="text-xs text-slate-400 dark:text-slate-600 italic">No especificada</span>
        )}
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => onViewInvoices(customer)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/2 text-slate-600 dark:text-slate-300 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-400 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            title="Ver facturas del cliente"
            aria-label={`Ver facturas de ${customer.firstName} ${customer.lastName}`}
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Facturas</span>
          </button>
          {isAdmin && (
            <>
              <button
                type="button"
                onClick={() => onEdit(customer)}
                className={`${ACTION_BUTTON_CLASS} hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-400`}
                title="Editar cliente"
                aria-label={`Editar cliente ${customer.firstName} ${customer.lastName}`}
              >
                <Edit2 className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => customer.id && onDelete(customer.id)}
                className={`${ACTION_BUTTON_CLASS} hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400`}
                title="Eliminar cliente"
                aria-label={`Eliminar cliente ${customer.firstName} ${customer.lastName}`}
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

export default React.memo(CustomerTableRow);
