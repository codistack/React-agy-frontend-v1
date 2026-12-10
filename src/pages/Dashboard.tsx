import React, { useEffect, useState } from 'react';
import { useAuthStore, selectIsAdmin } from '../store/authStore';
import { customerService, invoiceService, userService } from '../services/api';
import { isRequestCanceled } from '../utils/error';
import { Users, ShieldAlert, Award, Key, UserCheck, ChevronRight, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const userName = useAuthStore((state) => state.user?.email.split('@')[0] ?? '');
  const isAdmin = useAuthStore(selectIsAdmin);
  const [customerCount, setCustomerCount] = useState<number | null>(null);
  const [invoiceCount, setInvoiceCount] = useState<number | null>(null);
  const [userCount, setUserCount] = useState<number | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const fetchStats = async () => {
      try {
        setLoadingStats(true);
        setStatsError(false);

        if (isAdmin) {
          const [customers, invoices, users] = await Promise.all([
            customerService.getAll(controller.signal),
            invoiceService.getAll(controller.signal),
            userService.getAll(controller.signal),
          ]);
          setCustomerCount(customers.length);
          setInvoiceCount(invoices.length);
          setUserCount(users.length);
        } else {
          const [customers, invoices] = await Promise.all([
            customerService.getAll(controller.signal),
            invoiceService.getAll(controller.signal),
          ]);
          setCustomerCount(customers.length);
          setInvoiceCount(invoices.length);
        }
      } catch (err: unknown) {
        if (!isRequestCanceled(err)) {
          console.error('Error fetching dashboard stats', err);
          setStatsError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingStats(false);
        }
      }
    };

    fetchStats();
    return () => controller.abort();
  }, [isAdmin]);

  return (
    <div className="space-y-8">
      {/* Header welcome banner */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 overflow-hidden relative border border-slate-200 dark:border-white/5">
        <div aria-hidden="true" className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-2 relative z-10 min-w-0">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
            <Award className="w-5 h-5" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wider">Dashboard de Seguridad</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white text-balance">
            ¡Bienvenido de nuevo, <span className="text-gradient break-all">{userName}</span>!
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base max-w-xl text-pretty">
            Has iniciado sesión de manera segura. A continuación tienes un resumen del estado del sistema y los controles de acceso.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10 bg-white dark:bg-slate-950/40 border border-slate-200 dark:border-white/5 px-4 py-3 rounded-2xl shrink-0">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isAdmin ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400' : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'}`}>
            <UserCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">Nivel de Acceso</span>
            <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
              {isAdmin ? 'Administrador Core' : 'Operador de Lectura'}
            </span>
          </div>
        </div>
      </div>

      {statsError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-sm font-medium"
        >
          No se pudieron cargar algunas estadísticas del servidor.
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Customer Stats */}
        <div className="glass-panel glass-card-hover rounded-2xl p-6 flex items-start gap-4 border border-slate-200 dark:border-white/5">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1 text-left" aria-live="polite">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Clientes Totales</span>
            {loadingStats ? (
              <div className="h-9 w-16 bg-slate-200 dark:bg-white/5 animate-pulse rounded-md mt-1" />
            ) : (
              <p className="text-3xl font-extrabold text-slate-800 dark:text-white tabular-nums">
                {customerCount !== null ? customerCount : '--'}
              </p>
            )}
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Sincronizado con Supabase</p>
          </div>
        </div>

        {/* Invoice Stats */}
        <div className="glass-panel glass-card-hover rounded-2xl p-6 flex items-start gap-4 border border-slate-200 dark:border-white/5">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <FileText className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1 text-left" aria-live="polite">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Facturas Emitidas</span>
            {loadingStats ? (
              <div className="h-9 w-16 bg-slate-200 dark:bg-white/5 animate-pulse rounded-md mt-1" />
            ) : (
              <p className="text-3xl font-extrabold text-slate-800 dark:text-white tabular-nums">
                {invoiceCount !== null ? invoiceCount : '--'}
              </p>
            )}
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              {isAdmin ? 'Gestión completa habilitada' : 'Acceso de solo lectura'}
            </p>
          </div>
        </div>

        {/* User Stats (Admin-restricted) */}
        <div className="glass-panel glass-card-hover rounded-2xl p-6 flex items-start gap-4 relative overflow-hidden border border-slate-200 dark:border-white/5">
          {!isAdmin && (
            <div className="absolute inset-0 bg-slate-100/70 dark:bg-slate-950/50 backdrop-blur-[2px] flex flex-col items-center justify-center p-4 text-center z-10">
              <Key className="w-5 h-5 text-slate-500 mb-1" aria-hidden="true" />
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Acceso restringido a Admins</span>
            </div>
          )}
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1 text-left" aria-live="polite">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Usuarios Registrados</span>
            {loadingStats ? (
              <div className="h-9 w-16 bg-slate-200 dark:bg-white/5 animate-pulse rounded-md mt-1" />
            ) : (
              <p className="text-3xl font-extrabold text-slate-800 dark:text-white tabular-nums">
                {userCount !== null ? userCount : '--'}
              </p>
            )}
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Usuarios con accesos asignados</p>
          </div>
        </div>

        {/* System Details */}
        <div className="glass-panel glass-card-hover rounded-2xl p-6 flex items-start gap-4 border border-slate-200 dark:border-white/5">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1 text-left min-w-0">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Estado de Sesión</span>
            <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" aria-hidden="true" />
              Conexión Activa
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-1 truncate">JWT Cookie: HttpOnly (Lax)</p>
          </div>
        </div>
      </div>

      {/* Action shortcuts */}
      <section aria-labelledby="quick-actions-heading" className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6 border border-slate-200 dark:border-white/5">
        <h2 id="quick-actions-heading" className="text-lg font-bold text-slate-800 dark:text-white text-left text-balance">
          Acciones Rápidas
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            to="/customers"
            className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-slate-950/30 hover:bg-slate-100 dark:hover:bg-slate-950/50 hover:border-indigo-500/30 dark:hover:border-indigo-500/30 transition-colors duration-200 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col text-left min-w-0">
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200">Gestionar Clientes</span>
                <span className="text-xs text-slate-400 dark:text-slate-500 truncate">Listado, filtrado y acceso a facturas</span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 dark:text-slate-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-1 transition-transform shrink-0" aria-hidden="true" />
          </Link>

          <Link
            to="/invoices"
            className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-slate-950/30 hover:bg-slate-100 dark:hover:bg-slate-950/50 hover:border-emerald-500/30 dark:hover:border-emerald-500/30 transition-colors duration-200 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col text-left min-w-0">
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  {isAdmin ? 'Administrar Facturas' : 'Consultar Facturas'}
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500 truncate">
                  {isAdmin ? 'Crear, editar, eliminar y ver detalle' : 'Visualizar facturas e ítems por cliente'}
                </span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 dark:text-slate-500 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:translate-x-1 transition-transform shrink-0" aria-hidden="true" />
          </Link>

          {isAdmin ? (
            <Link
              to="/users"
              className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-slate-950/30 hover:bg-slate-100 dark:hover:bg-slate-950/50 hover:border-purple-500/30 dark:hover:border-purple-500/30 transition-colors duration-200 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex flex-col text-left min-w-0">
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-200">Administrar Usuarios</span>
                  <span className="text-xs text-slate-400 dark:text-slate-500 truncate">Visualizar lista completa de usuarios del sistema</span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 dark:text-slate-500 group-hover:text-purple-600 dark:group-hover:text-purple-400 group-hover:translate-x-1 transition-transform shrink-0" aria-hidden="true" />
            </Link>
          ) : (
            <div
              className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-200/30 dark:bg-slate-950/10 opacity-60 cursor-not-allowed"
              title="Esta acción requiere privilegios de administrador"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center shrink-0">
                  <Key className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex flex-col text-left min-w-0">
                  <span className="text-sm font-bold text-slate-500 dark:text-slate-400">Ver Usuarios (Bloqueado)</span>
                  <span className="text-xs text-slate-500 dark:text-slate-600 truncate">Requiere permisos ROLE_ADMIN</span>
                </div>
              </div>
              <Key className="w-5 h-5 text-slate-400 dark:text-slate-600 shrink-0" aria-hidden="true" />
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
