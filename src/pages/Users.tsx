import React, { useCallback, useEffect, useState } from 'react';
import type { UserDto, UserCreateDto } from '../types';
import { userService } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { getApiErrorMessage, isRequestCanceled } from '../utils/error';
import { useFilteredPagination } from '../hooks/useFilteredPagination';
import { Shield, Plus } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import UserTable from '../components/users/UserTable';
import Pagination from '../components/Pagination';
import UserModal from '../components/users/UserModal';
import ConfirmModal from '../components/ConfirmModal';
import TableSkeleton from '../components/ui/TableSkeleton';
import Toast from '../components/Toast';
import type { ToastType } from '../components/Toast';

const matchesUserQuery = (u: UserDto, query: string): boolean =>
  u.email.toLowerCase().includes(query) || u.roles.toLowerCase().includes(query);

const UsersList: React.FC = () => {
  const [users, setUsers] = useState<UserDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserDto | null>(null);

  // Confirm delete states
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [userToDeleteId, setUserToDeleteId] = useState<number | null>(null);

  const currentUserId = useAuthStore((state) => state.user?.id);

  const {
    searchQuery,
    handleSearchChange,
    currentPage,
    setCurrentPage,
    totalPages,
    totalElements,
    paginatedItems: paginatedUsers,
    startElement,
    endElement,
  } = useFilteredPagination(users, matchesUserQuery, 5);

  useEffect(() => {
    const controller = new AbortController();

    const fetchUsers = async () => {
      try {
        setLoading(true);
        const data = await userService.getAll(controller.signal);
        setUsers(data);
      } catch (err: unknown) {
        if (!isRequestCanceled(err)) {
          console.error(err);
          setToast({
            message: getApiErrorMessage(err, 'Error al cargar el listado de usuarios.'),
            type: 'error',
          });
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchUsers();
    return () => controller.abort();
  }, []);

  const handleOpenAddModal = useCallback(() => {
    setSelectedUser(null);
    setIsModalOpen(true);
  }, []);

  const handleOpenEditModal = useCallback((userItem: UserDto) => {
    setSelectedUser(userItem);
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

  const handleSaveUser = useCallback(async (payload: UserCreateDto & { id?: number }) => {
    if (payload.id) {
      const updated = await userService.update(payload.id, payload);
      setUsers((prev) => prev.map((u) => (u.id === payload.id ? updated : u)));
      setToast({ message: 'Usuario actualizado correctamente.', type: 'success' });
    } else {
      const created = await userService.register(payload);
      setUsers((prev) => [created, ...prev]);
      setToast({ message: 'Usuario creado correctamente.', type: 'success' });
    }
    setIsModalOpen(false);
  }, []);

  const handleDeleteClick = useCallback((id: number) => {
    setUserToDeleteId(id);
    setIsConfirmOpen(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (userToDeleteId === null) return;

    try {
      await userService.delete(userToDeleteId);
      setUsers((prev) => prev.filter((u) => u.id !== userToDeleteId));
      setToast({ message: 'Usuario eliminado correctamente.', type: 'success' });
    } catch (err: unknown) {
      console.error(err);
      setToast({
        message: getApiErrorMessage(err, 'Error al eliminar el usuario.'),
        type: 'error',
      });
    } finally {
      setUserToDeleteId(null);
    }
  }, [userToDeleteId]);

  return (
    <div className="space-y-6 text-left">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight flex items-center gap-2 text-balance">
            <Shield className="w-7 h-7 text-purple-600 dark:text-purple-400" aria-hidden="true" />
            Administración de Usuarios
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 text-pretty">
            Gestiona cuentas de usuario, contraseñas y niveles de acceso.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-sm shadow-lg shadow-purple-600/20 active:scale-95 transition-[background-color,transform] cursor-pointer self-start sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 dark:focus-visible:ring-offset-[#070a13]"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Añadir Usuario
        </button>
      </div>

      {/* Search Bar Component */}
      <SearchBar
        value={searchQuery}
        onChange={handleSearchChange}
        placeholder="Buscar usuario por correo o rol…"
      />

      {/* Main Table Component */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-200 dark:border-white/5">
        {loading ? (
          <TableSkeleton label="Cargando usuarios…" />
        ) : (
          <>
            <UserTable
              users={paginatedUsers}
              currentUserId={currentUserId}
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
              itemName="usuarios"
            />
          </>
        )}
      </div>

      {/* User Edit/Add Modal */}
      <UserModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveUser}
        user={selectedUser}
      />

      {/* User Confirm Delete Modal */}
      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={handleCloseConfirm}
        onConfirm={handleConfirmDelete}
        title="¿Eliminar Usuario?"
        message="¿Estás seguro de que deseas eliminar este usuario? Perderá acceso inmediato a la plataforma."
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

export default UsersList;
