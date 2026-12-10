import React, { useEffect, useMemo, useState } from 'react';
import type { CustomerDto, InvoiceDto, InvoiceStatus } from '../../types';
import { invoiceSchema } from '../../utils/schemas';
import { getApiErrorMessage, getApiFieldErrors } from '../../utils/error';
import { Plus, Save, Trash2 } from 'lucide-react';
import { Modal, ModalHeader, ModalFooter } from '../ui/Modal';
import { formatCurrency } from './invoiceHelpers';

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (invoice: InvoiceDto) => Promise<void>;
  customers: CustomerDto[];
  invoice?: InvoiceDto | null;
  lockedCustomerId?: number;
}

interface ItemDraft {
  id?: number;
  description: string;
  quantity: string;
  unitPrice: string;
}

const createEmptyItem = (): ItemDraft => ({
  description: '',
  quantity: '1',
  unitPrice: '0',
});

const getTodayIso = (): string => new Date().toISOString().slice(0, 10);

const INPUT_BASE =
  'w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-950/40 border text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors text-sm';

const InvoiceModal: React.FC<InvoiceModalProps> = ({
  isOpen,
  onClose,
  onSave,
  customers,
  invoice,
  lockedCustomerId,
}) => {
  const [customerId, setCustomerId] = useState<string>('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [status, setStatus] = useState<InvoiceStatus>('PENDING');
  const [issueDate, setIssueDate] = useState(getTodayIso());
  const [dueDate, setDueDate] = useState('');
  const [description, setDescription] = useState('');
  const [items, setItems] = useState<ItemDraft[]>([createEmptyItem()]);

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;

    if (invoice) {
      setCustomerId(String(invoice.customerId ?? lockedCustomerId ?? ''));
      setInvoiceNumber(invoice.invoiceNumber ?? '');
      setStatus(invoice.status ?? 'PENDING');
      setIssueDate(invoice.issueDate ?? getTodayIso());
      setDueDate(invoice.dueDate ?? '');
      setDescription(invoice.description ?? '');
      setItems(
        invoice.items && invoice.items.length > 0
          ? invoice.items.map((it) => ({
              id: it.id,
              description: it.description,
              quantity: String(it.quantity),
              unitPrice: String(it.unitPrice),
            }))
          : [createEmptyItem()]
      );
    } else {
      const initialCustomer = lockedCustomerId ?? customers[0]?.id;
      setCustomerId(initialCustomer ? String(initialCustomer) : '');
      setInvoiceNumber('');
      setStatus('PENDING');
      setIssueDate(getTodayIso());
      setDueDate('');
      setDescription('');
      setItems([createEmptyItem()]);
    }
    setErrors({});
  }, [invoice, isOpen, lockedCustomerId, customers]);

  const grandTotal = useMemo(
    () =>
      items.reduce((sum, item) => {
        const qty = Number(item.quantity);
        const price = Number(item.unitPrice);
        if (!Number.isFinite(qty) || !Number.isFinite(price) || qty < 0 || price < 0) {
          return sum;
        }
        return sum + qty * price;
      }, 0),
    [items]
  );

  const clearError = (key: string) => {
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleItemChange = (index: number, field: keyof ItemDraft, value: string) => {
    setItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
    clearError(`items.${index}.${field}`);
    clearError('items');
  };

  const handleAddItem = () => {
    setItems((prev) => [...prev, createEmptyItem()]);
    clearError('items');
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, idx) => idx !== index));
    setErrors({});
  };

  const validateAndBuildPayload = (): InvoiceDto | null => {
    const parsedCustomerId = Number(customerId);
    const parsedItems = items.map((item) => ({
      id: item.id,
      description: item.description.trim(),
      quantity: Number(item.quantity),
      unitPrice: Number(item.unitPrice),
    }));

    const result = invoiceSchema.safeParse({
      customerId: Number.isFinite(parsedCustomerId) ? parsedCustomerId : 0,
      invoiceNumber: invoiceNumber.trim(),
      description: description.trim() || undefined,
      status,
      issueDate: issueDate || undefined,
      dueDate: dueDate || undefined,
      items: parsedItems,
    });

    if (!result.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join('.');
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return null;
    }

    setErrors({});
    const payload: InvoiceDto = {
      customerId: result.data.customerId,
      invoiceNumber: result.data.invoiceNumber,
      description: result.data.description,
      status: result.data.status,
      issueDate: result.data.issueDate,
      dueDate: result.data.dueDate,
      items: parsedItems.map((it) => ({
        id: it.id,
        description: it.description,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
      })),
    };

    if (invoice?.id) {
      payload.id = invoice.id;
    }
    return payload;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = validateAndBuildPayload();
    if (!payload) return;

    setLoading(true);
    setErrors({});
    try {
      await onSave(payload);
    } catch (err: unknown) {
      console.error('Invoice save error:', err);
      const fieldErrors = getApiFieldErrors(err);
      if (fieldErrors) {
        setErrors(fieldErrors);
      } else {
        setErrors({
          general: getApiErrorMessage(err, 'Ocurrió un error al guardar la factura.'),
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const isCustomerLocked = lockedCustomerId !== undefined;

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="2xl">
      <ModalHeader>{invoice ? 'Editar Factura' : 'Nueva Factura'}</ModalHeader>

      {errors.general && (
        <div
          role="alert"
          aria-live="polite"
          className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 dark:text-rose-400 text-xs font-semibold"
        >
          {errors.general}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5 text-left">
        {/* Header Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="inv-customer"
              className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5"
            >
              Cliente
            </label>
            <select
              id="inv-customer"
              name="customerId"
              value={customerId}
              disabled={isCustomerLocked}
              onChange={(e) => {
                setCustomerId(e.target.value);
                clearError('customerId');
              }}
              className={`${INPUT_BASE} ${
                errors.customerId ? 'border-rose-500/60' : 'border-slate-300 dark:border-white/10'
              } disabled:opacity-70`}
              required
            >
              <option value="">Selecciona un cliente…</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.firstName} {c.lastName} ({c.email})
                </option>
              ))}
            </select>
            {errors.customerId && (
              <p className="text-rose-500 dark:text-rose-400 text-xs mt-1 font-medium">
                {errors.customerId}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="inv-number"
              className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5"
            >
              Número de Factura
            </label>
            <input
              id="inv-number"
              name="invoiceNumber"
              type="text"
              value={invoiceNumber}
              onChange={(e) => {
                setInvoiceNumber(e.target.value);
                clearError('invoiceNumber');
              }}
              placeholder="INV-2026-0006"
              className={`${INPUT_BASE} font-mono ${
                errors.invoiceNumber
                  ? 'border-rose-500/60'
                  : 'border-slate-300 dark:border-white/10'
              }`}
              required
            />
            {errors.invoiceNumber && (
              <p className="text-rose-500 dark:text-rose-400 text-xs mt-1 font-medium">
                {errors.invoiceNumber}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="inv-status"
              className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5"
            >
              Estado
            </label>
            <select
              id="inv-status"
              name="status"
              value={status}
              onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
              className={`${INPUT_BASE} border-slate-300 dark:border-white/10`}
            >
              <option value="PENDING">Pendiente</option>
              <option value="PAID">Pagada</option>
              <option value="OVERDUE">Vencida</option>
              <option value="CANCELLED">Anulada</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="inv-issue-date"
              className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5"
            >
              Fecha Emisión
            </label>
            <input
              id="inv-issue-date"
              name="issueDate"
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className={`${INPUT_BASE} border-slate-300 dark:border-white/10`}
            />
          </div>

          <div>
            <label
              htmlFor="inv-due-date"
              className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5"
            >
              Fecha Vencimiento
            </label>
            <input
              id="inv-due-date"
              name="dueDate"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={`${INPUT_BASE} border-slate-300 dark:border-white/10`}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="inv-description"
            className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5"
          >
            Descripción General (Opcional)
          </label>
          <input
            id="inv-description"
            name="description"
            type="text"
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              clearError('description');
            }}
            placeholder="Servicios de desarrollo y consultoría"
            className={`${INPUT_BASE} ${
              errors.description ? 'border-rose-500/60' : 'border-slate-300 dark:border-white/10'
            }`}
          />
          {errors.description && (
            <p className="text-rose-500 dark:text-rose-400 text-xs mt-1 font-medium">
              {errors.description}
            </p>
          )}
        </div>

        {/* Line Items Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Líneas / Ítems de Factura ({items.length})
            </span>
            <button
              type="button"
              onClick={handleAddItem}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 text-xs font-bold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Agregar Ítem
            </button>
          </div>

          {errors.items && (
            <p className="text-rose-500 dark:text-rose-400 text-xs font-medium">{errors.items}</p>
          )}

          <div className="space-y-2.5">
            {items.map((item, idx) => {
              const rowSubtotal =
                (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
              const descError = errors[`items.${idx}.description`];
              const qtyError = errors[`items.${idx}.quantity`];
              const priceError = errors[`items.${idx}.unitPrice`];

              return (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/30 border border-slate-200 dark:border-white/5 space-y-2"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-start">
                    <div className="sm:col-span-5">
                      <label
                        htmlFor={`inv-item-desc-${idx}`}
                        className="block text-[10px] font-bold uppercase text-slate-400 mb-1"
                      >
                        Descripción
                      </label>
                      <input
                        id={`inv-item-desc-${idx}`}
                        name={`items[${idx}].description`}
                        type="text"
                        value={item.description}
                        onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                        placeholder="Concepto o servicio"
                        className={`${INPUT_BASE} ${
                          descError
                            ? 'border-rose-500/60'
                            : 'border-slate-300 dark:border-white/10'
                        }`}
                        required
                      />
                      {descError && (
                        <p className="text-rose-500 text-[11px] mt-0.5">{descError}</p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor={`inv-item-qty-${idx}`}
                        className="block text-[10px] font-bold uppercase text-slate-400 mb-1"
                      >
                        Cant.
                      </label>
                      <input
                        id={`inv-item-qty-${idx}`}
                        name={`items[${idx}].quantity`}
                        type="number"
                        min={1}
                        step={1}
                        value={item.quantity}
                        onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                        className={`${INPUT_BASE} tabular-nums ${
                          qtyError
                            ? 'border-rose-500/60'
                            : 'border-slate-300 dark:border-white/10'
                        }`}
                        required
                      />
                      {qtyError && (
                        <p className="text-rose-500 text-[11px] mt-0.5">{qtyError}</p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor={`inv-item-price-${idx}`}
                        className="block text-[10px] font-bold uppercase text-slate-400 mb-1"
                      >
                        Precio Unit.
                      </label>
                      <input
                        id={`inv-item-price-${idx}`}
                        name={`items[${idx}].unitPrice`}
                        type="number"
                        min={0}
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) => handleItemChange(idx, 'unitPrice', e.target.value)}
                        className={`${INPUT_BASE} tabular-nums ${
                          priceError
                            ? 'border-rose-500/60'
                            : 'border-slate-300 dark:border-white/10'
                        }`}
                        required
                      />
                      {priceError && (
                        <p className="text-rose-500 text-[11px] mt-0.5">{priceError}</p>
                      )}
                    </div>

                    <div className="sm:col-span-2 flex flex-col justify-center">
                      <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        Subtotal
                      </span>
                      <span className="py-2 text-sm font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                        {formatCurrency(rowSubtotal)}
                      </span>
                    </div>

                    <div className="sm:col-span-1 flex items-end justify-end sm:pt-5">
                      <button
                        type="button"
                        disabled={items.length <= 1}
                        onClick={() => handleRemoveItem(idx)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-500/10 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                        title="Eliminar línea"
                        aria-label={`Eliminar ítem ${idx + 1}`}
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Total */}
        <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-indigo-500/8 dark:bg-indigo-500/10 border border-indigo-500/20">
          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
            Total Calculado
          </span>
          <span className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400 tabular-nums">
            {formatCurrency(grandTotal)}
          </span>
        </div>

        <ModalFooter>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold border border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-white/5 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            {loading ? (
              <>
                <div
                  className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"
                  aria-hidden="true"
                />
                <span>Guardando…</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" aria-hidden="true" />
                {invoice ? 'Actualizar Factura' : 'Crear Factura'}
              </>
            )}
          </button>
        </ModalFooter>
      </form>
    </Modal>
  );
};

export default InvoiceModal;
