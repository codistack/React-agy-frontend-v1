import React from 'react';
import type { InvoiceStatus } from '../../types';
import { INVOICE_STATUS_META } from './invoiceHelpers';

interface InvoiceStatusBadgeProps {
  status?: InvoiceStatus;
}

const InvoiceStatusBadge: React.FC<InvoiceStatusBadgeProps> = ({ status = 'PENDING' }) => {
  const meta = INVOICE_STATUS_META[status] ?? INVOICE_STATUS_META.PENDING;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
};

export default InvoiceStatusBadge;
