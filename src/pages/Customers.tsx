import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { CustomerDto } from '../types';
import { customerService } from '../services/api';
import { selectIsAdmin, useAuthStore } from '../store/authStore';
import { getApiErrorMessage, isRequestCanceled } from '../utils/error';
import { useFilteredPagination } from '../hooks/useFilteredPagination';
import { Plus, Users } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import CustomerTable from '../components/customers/CustomerTable';
import Pagination from '../components/Pagination';
import CustomerModal from '../components/customers/CustomerModal';
import ConfirmModal from '../components/ConfirmModal';
import TableSkeleton from '../components/ui/TableSkeleton';
import Toast from '../components/Toast';
import type { ToastType } from '../components/Toast';

const matchesCustomerQuery = (customer: CustomerDto, query: string): boolean =>
  customer.firstName.toLowerCase().includes(query) ||
  customer.lastName.toLowerCase().includes(query) ||
  customer.email.toLowerCase().includes(query) ||
  Boolean(customer.phone && customer.phone.toLowerCase().includes(query)) ||
  Boolean(customer.address && customer.address.toLowerCase().includes(query));

const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<CustomerDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerDto | null>(null);

  // Confirm delete states
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [customerToDeleteId, setCustomerToDeleteId] = useState<number | null>(null);

  const isAdmin = useAuthStore(selectIsAdmin);
  const navigate = useNavigate();

  const {
    searchQuery,
    handleSearchChange,
    currentPage,
    setCurrentPage,
    totalPages,
    totalElements,
    paginatedItems: paginatedCustomers,
    startElement,
    endElement,
  } = useFilteredPagination(customers, matchesCustomerQuery, 5);

  useEffect(() => {
    const controller = new AbortController();

    const fetchCustomers = async () => {
      try {
        setLoading(true);
        const data = await customerService.getAll(controller.signal);
        setCustomers(data);
      } catch (err: unknown) {
        if (!isRequestCanceled(err)) {
          console.error(err);
          setToast({
            message: getApiErrorMessage(err, 'Error al cargar el listado de clientes.'),
            type: 'error',
          });
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchCustomers();
    return () => controller.abort();
  }, []);

  const handleViewInvoices = useCallback(
    (customer: CustomerDto) => {
      if (customer.id) {
        navigate(`/customers/${customer.id}/invoices`);
      }
    },
    [navigate]
  );

  const handleOpenAddModal = useCallback(() => {
    setSelectedCustomer(null);
    setIsModalOpen(true);
  }, []);

  const handleOpenEditModal = useCallback((customer: CustomerDto) => {
    setSelectedCustomer(customer);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const handleCloseConfirm = useCallback(() => {
    setIsConfirmOpen(false);
  }, []);

  const handleCloseToast = useCallback(() => {
    setToast(null);
  }, []);

  const handleSaveCustomer = useCallback(async (payload: CustomerDto) => {
    if (payload.id) {
      const updated = await customerService.update(payload.id, payload);
      setCustomers((prev) => prev.map((c) => (c.id === payload.id ? updated : c)));
      setToast({ message: 'Cliente actualizado correctamente.', type: 'success' });
    } else {
      const created = await customerService.create(payload);
      setCustomers((prev) => [created, ...prev]);
      setToast({ message: 'Cliente creado correctamente.', type: 'success' });
    }
    setIsModalOpen(false);
  }, []);

  const handleDeleteClick = useCallback((id: number) => {
    setCustomerToDeleteId(id);
    setIsConfirmOpen(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (customerToDeleteId === null) return;

    try {
      await customerService.delete(customerToDeleteId);
      setCustomers((prev) => prev.filter((c) => c.id !== customerToDeleteId));
      setToast({ message: 'Cliente eliminado correctamente.', type: 'success' });
    } catch (err: unknown) {
      console.error(err);
      setToast({
        message: getApiErrorMessage(err, 'Error al eliminar el cliente.'),
        type: 'error',
      });
    } finally {
      setCustomerToDeleteId(null);
    }
  }, [customerToDeleteId]);

  return (
    <div className="space-y-6 text-left">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight flex items-center gap-2 text-balance">
            <Users className="w-7 h-7 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            Gestión de Clientes
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 text-pretty">
            Visualiza y administra el catálogo de clientes del sistema.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/20 active:scale-95 transition-[background-color,transform] cursor-pointer self-start sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 dark:focus-visible:ring-offset-[#070a13]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Añadir Cliente
          </button>
        )}
      </div>

      {/* Search Bar Component */}
      <SearchBar
        value={searchQuery}
        onChange={handleSearchChange}
        placeholder="Buscar por nombre, correo, teléfono o dirección…"
      />

      {/* Main Table Component */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-200 dark:border-white/5">
        {loading ? (
          <TableSkeleton label="Cargando clientes…" />
        ) : (
          <>
            <CustomerTable
              customers={paginatedCustomers}
              isAdmin={isAdmin}
              onViewInvoices={handleViewInvoices}
              onEdit={handleOpenEditModal}
              onDelete={handleDeleteClick}
            />

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              startElement={startElement}
              endElement={endElement}
              totalElements={totalElements}
              onPageChange={setCurrentPage}
              itemName="clientes"
            />
          </>
        )}
      </div>

      {/* Form Modal */}
      <CustomerModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveCustomer}
        customer={selectedCustomer}
      />

      {/* Confirm Delete Dialog */}
      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={handleCloseConfirm}
        onConfirm={handleConfirmDelete}
        title="¿Eliminar Cliente?"
        message="¿Estás seguro de que deseas eliminar este cliente? Se borrará de la base de datos de forma permanente."
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={handleCloseToast}
        />
      )}
    </div>
  );
};

export default Customers;
