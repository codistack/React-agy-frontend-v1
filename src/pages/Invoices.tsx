import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { CustomerDto, InvoiceDto, InvoiceStatus } from '../types';
import { customerService, invoiceService } from '../services/api';
import { selectIsAdmin, useAuthStore } from '../store/authStore';
import { getApiErrorMessage, isRequestCanceled } from '../utils/error';
import { useFilteredPagination } from '../hooks/useFilteredPagination';
import { ArrowLeft, Eye, FileText, Plus, User } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import Pagination from '../components/Pagination';
import ConfirmModal from '../components/ConfirmModal';
import TableSkeleton from '../components/ui/TableSkeleton';
import Toast from '../components/Toast';
import type { ToastType } from '../components/Toast';
import InvoiceTable from '../components/invoices/InvoiceTable';
import InvoiceModal from '../components/invoices/InvoiceModal';
import InvoiceDetailModal from '../components/invoices/InvoiceDetailModal';
import { INVOICE_STATUS_META } from '../components/invoices/invoiceHelpers';

const STATUS_FILTER_OPTIONS: Array<{ value: 'ALL' | InvoiceStatus; label: string }> = [
  { value: 'ALL', label: 'Todas' },
  { value: 'PENDING', label: 'Pendientes' },
  { value: 'PAID', label: 'Pagadas' },
  { value: 'OVERDUE', label: 'Vencidas' },
  { value: 'CANCELLED', label: 'Anuladas' },
];

const matchesInvoiceQuery = (invoice: InvoiceDto, query: string): boolean => {
  const statusLabel = invoice.status ? INVOICE_STATUS_META[invoice.status]?.label.toLowerCase() : '';
  return (
    invoice.invoiceNumber.toLowerCase().includes(query) ||
    Boolean(invoice.customerName && invoice.customerName.toLowerCase().includes(query)) ||
    Boolean(invoice.description && invoice.description.toLowerCase().includes(query)) ||
    statusLabel.includes(query)
  );
};

const Invoices: React.FC = () => {
  const { customerId: customerIdParam } = useParams<{ customerId?: string }>();
  const scopedCustomerId = customerIdParam ? Number(customerIdParam) : undefined;
  const isValidCustomerId =
    scopedCustomerId === undefined || (Number.isInteger(scopedCustomerId) && scopedCustomerId > 0);

  const [invoices, setInvoices] = useState<InvoiceDto[]>([]);
  const [customers, setCustomers] = useState<CustomerDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'ALL' | InvoiceStatus>('ALL');
  const [customerFilter, setCustomerFilter] = useState<string>('ALL');
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<InvoiceDto | null>(null);
  const [viewingInvoice, setViewingInvoice] = useState<InvoiceDto | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [invoiceToDeleteId, setInvoiceToDeleteId] = useState<number | null>(null);

  const isAdmin = useAuthStore(selectIsAdmin);

  useEffect(() => {
    if (!isValidCustomerId) {
      setLoading(false);
      setToast({ message: 'ID de cliente inválido.', type: 'error' });
      return;
    }

    const controller = new AbortController();

    const fetchData = async () => {
      try {
        setLoading(true);
        const [invoiceData, customerData] = await Promise.all([
          scopedCustomerId !== undefined
            ? invoiceService.getByCustomerId(scopedCustomerId, controller.signal)
            : invoiceService.getAll(controller.signal),
          customerService.getAll(controller.signal),
        ]);
        setInvoices(invoiceData);
        setCustomers(customerData);
      } catch (err: unknown) {
        if (!isRequestCanceled(err)) {
          console.error(err);
          setToast({
            message: getApiErrorMessage(err, 'Error al cargar las facturas.'),
            type: 'error',
          });
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchData();
    return () => controller.abort();
  }, [scopedCustomerId, isValidCustomerId]);

  const scopedCustomer = useMemo(
    () =>
      scopedCustomerId !== undefined
        ? customers.find((c) => c.id === scopedCustomerId) ?? null
        : null,
    [customers, scopedCustomerId]
  );

  const prefilteredInvoices = useMemo(
    () =>
      invoices.filter((inv) => {
        if (statusFilter !== 'ALL' && inv.status !== statusFilter) return false;
        if (
          scopedCustomerId === undefined &&
          customerFilter !== 'ALL' &&
          String(inv.customerId) !== customerFilter
        ) {
          return false;
        }
        return true;
      }),
    [invoices, statusFilter, customerFilter, scopedCustomerId]
  );

  const {
    searchQuery,
    handleSearchChange,
    currentPage,
    setCurrentPage,
    totalPages,
    totalElements,
    paginatedItems: paginatedInvoices,
    startElement,
    endElement,
  } = useFilteredPagination(prefilteredInvoices, matchesInvoiceQuery, 5);

  const handleOpenCreate = useCallback(() => {
    setEditingInvoice(null);
    setIsFormModalOpen(true);
  }, []);

  const handleOpenEdit = useCallback((invoice: InvoiceDto) => {
    setEditingInvoice(invoice);
    setIsFormModalOpen(true);
  }, []);

  const handleCloseForm = useCallback(() => {
    setIsFormModalOpen(false);
  }, []);

  const handleSaveInvoice = useCallback(
    async (payload: InvoiceDto) => {
      if (payload.id) {
        const updated = await invoiceService.update(payload.id, payload);
        setInvoices((prev) => {
          if (scopedCustomerId !== undefined && updated.customerId !== scopedCustomerId) {
            return prev.filter((inv) => inv.id !== updated.id);
          }
          return prev.map((inv) => (inv.id === payload.id ? updated : inv));
        });
        setToast({ message: 'Factura actualizada correctamente.', type: 'success' });
      } else {
        const created =
          scopedCustomerId !== undefined
            ? await invoiceService.createForCustomer(scopedCustomerId, payload)
            : await invoiceService.create(payload);
        setInvoices((prev) => [created, ...prev]);
        setToast({ message: 'Factura creada correctamente.', type: 'success' });
      }
      setIsFormModalOpen(false);
    },
    [scopedCustomerId]
  );

  const handleDeleteClick = useCallback((id: number) => {
    setInvoiceToDeleteId(id);
    setIsConfirmOpen(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (invoiceToDeleteId === null) return;
    try {
      await invoiceService.delete(invoiceToDeleteId);
      setInvoices((prev) => prev.filter((inv) => inv.id !== invoiceToDeleteId));
      setToast({ message: 'Factura eliminada correctamente.', type: 'success' });
    } catch (err: unknown) {
      console.error(err);
      setToast({
        message: getApiErrorMessage(err, 'Error al eliminar la factura.'),
        type: 'error',
      });
    } finally {
      setInvoiceToDeleteId(null);
    }
  }, [invoiceToDeleteId]);

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          {scopedCustomerId !== undefined && (
            <Link
              to="/customers"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Volver a Clientes
            </Link>
          )}
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight flex items-center gap-2 text-balance">
            <FileText className="w-7 h-7 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            {scopedCustomer
              ? `Facturas de ${scopedCustomer.firstName} ${scopedCustomer.lastName}`
              : scopedCustomerId !== undefined
                ? `Facturas del Cliente #${scopedCustomerId}`
                : 'Gestión de Facturas'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 text-pretty">
            {isAdmin
              ? 'Crea, edita, consulta y administra las facturas y sus líneas de detalle.'
              : 'Consulta las facturas emitidas y su detalle de ítems en modo solo lectura.'}
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {!isAdmin && (
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              <Eye className="w-4 h-4" aria-hidden="true" />
              Solo lectura
            </span>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={handleOpenCreate}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/20 active:scale-95 transition-[background-color,transform] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Nueva Factura
            </button>
          )}
        </div>
      </div>

      {/* Customer Banner when scoped */}
      {scopedCustomer && (
        <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-white/5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              <User className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-800 dark:text-white">
                {scopedCustomer.firstName} {scopedCustomer.lastName}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {scopedCustomer.email}
                {scopedCustomer.phone ? ` · ${scopedCustomer.phone}` : ''}
              </div>
            </div>
          </div>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {invoices.length} {invoices.length === 1 ? 'factura registrada' : 'facturas registradas'}
          </span>
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
        <div className="flex-1">
          <SearchBar
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Buscar por número, cliente, descripción o estado…"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {scopedCustomerId === undefined && (
            <select
              id="inv-filter-customer"
              name="customerFilter"
              aria-label="Filtrar por cliente"
              value={customerFilter}
              onChange={(e) => {
                setCustomerFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">Todos los clientes</option>
              {customers.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.firstName} {c.lastName}
                </option>
              ))}
            </select>
          )}

          <div className="flex flex-wrap gap-1.5">
            {STATUS_FILTER_OPTIONS.map((opt) => {
              const active = statusFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setStatusFilter(opt.value);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-200 dark:border-white/5">
        {loading ? (
          <TableSkeleton label="Cargando facturas…" />
        ) : (
          <>
            <InvoiceTable
              invoices={paginatedInvoices}
              isAdmin={isAdmin}
              showCustomerColumn={scopedCustomerId === undefined}
              onView={setViewingInvoice}
              onEdit={handleOpenEdit}
              onDelete={handleDeleteClick}
            />

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              startElement={startElement}
              endElement={endElement}
              totalElements={totalElements}
              onPageChange={setCurrentPage}
              itemName="facturas"
            />
          </>
        )}
      </div>

      {/* Detail Modal (USER & ADMIN) */}
      <InvoiceDetailModal
        isOpen={viewingInvoice !== null}
        onClose={() => setViewingInvoice(null)}
        invoice={viewingInvoice}
        isAdmin={isAdmin}
        onEdit={handleOpenEdit}
      />

      {/* Form Modal (ADMIN only) */}
      {isAdmin && (
        <InvoiceModal
          isOpen={isFormModalOpen}
          onClose={handleCloseForm}
          onSave={handleSaveInvoice}
          customers={customers}
          invoice={editingInvoice}
          lockedCustomerId={scopedCustomerId}
        />
      )}

      {/* Confirm Delete (ADMIN only) */}
      {isAdmin && (
        <ConfirmModal
          isOpen={isConfirmOpen}
          onClose={() => setIsConfirmOpen(false)}
          onConfirm={handleConfirmDelete}
          title="¿Eliminar Factura?"
          message="¿Estás seguro de que deseas eliminar esta factura y todos sus ítems? Esta acción no se puede deshacer."
        />
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default Invoices;
