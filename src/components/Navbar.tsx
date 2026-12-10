import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore, selectIsAdmin } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { LogOut, Users, User, LayoutDashboard, Shield, Sun, Moon, FileText } from 'lucide-react';

interface NavItem {
  to: string;
  label: string;
  Icon: React.FC<{ className?: string }>;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/customers', label: 'Clientes', Icon: Users },
  { to: '/invoices', label: 'Facturas', Icon: FileText },
  { to: '/users', label: 'Usuarios', Icon: User, adminOnly: true },
];

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#0b0f19]';

const Navbar: React.FC = () => {
  const userEmail = useAuthStore((state) => state.user?.email);
  const logout = useAuthStore((state) => state.logout);
  const isAdmin = useAuthStore(selectIsAdmin);

  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to logout', error);
    }
  };

  const visibleNavItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  return (
    <>
      <nav
        aria-label="Navegación principal"
        className="glass-panel sticky top-0 z-40 border-b border-slate-200/50 dark:border-white/5 px-4 sm:px-6 py-3.5"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Logo and Brand */}
          <Link to="/dashboard" className={`flex items-center gap-2.5 group rounded-xl px-1 py-0.5 ${FOCUS_RING}`}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
              <Shield className="w-5 h-5 text-white" aria-hidden="true" />
            </div>
            <span translate="no" className="font-extrabold text-xl tracking-tight text-slate-800 dark:text-white group-hover:opacity-90 transition-opacity">
              AGY <span className="text-indigo-600 dark:text-indigo-400">Security</span>
            </span>
          </Link>

          {/* Center Links */}
          <div className="hidden md:flex items-center gap-1.5">
            {visibleNavItems.map(({ to, label, Icon }) => {
              const active =
                to === '/invoices'
                  ? location.pathname.startsWith('/invoices') ||
                    /^\/customers\/\d+\/invoices/.test(location.pathname)
                  : location.pathname === to;
              const activeClass = active
                ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/8 dark:bg-indigo-500/12 border-indigo-500/15 dark:border-indigo-500/25 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-white/5 border-transparent';

              return (
                <Link
                  key={to}
                  to={to}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors duration-200 ${activeClass} ${FOCUS_RING}`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  {label}
                </Link>
              );
            })}
          </div>

          {/* User profile & Actions */}
          <div className="flex items-center gap-2.5 min-w-0">
            {/* User Info */}
            <div className="hidden sm:flex flex-col text-right mr-1 min-w-0 max-w-[200px]">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate" title={userEmail}>
                {userEmail}
              </span>
              <span className="text-[11px] font-semibold mt-0.5 self-end">
                {isAdmin ? (
                  <span className="px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                    Administrador
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                    Usuario
                  </span>
                )}
              </span>
            </div>

            {/* Theme Switcher Button */}
            <button
              type="button"
              onClick={toggleTheme}
              className={`flex items-center justify-center w-10 h-10 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 active:scale-95 transition-[background-color,transform] duration-200 cursor-pointer shrink-0 ${FOCUS_RING}`}
              title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="w-5 h-5 text-indigo-600" aria-hidden="true" />
              )}
            </button>

            {/* Logout Button */}
            <button
              type="button"
              onClick={handleLogout}
              className={`flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold border border-slate-200 dark:border-white/5 bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-rose-500/10 hover:border-rose-500/20 hover:text-rose-600 dark:hover:text-rose-400 active:scale-95 transition-colors duration-200 cursor-pointer shrink-0 ${FOCUS_RING}`}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-[#0b0f19]/90 backdrop-blur-md border-t border-slate-200/50 dark:border-white/5 px-4 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-lg flex items-center justify-around"
      >
        {visibleNavItems.map(({ to, label, Icon }) => {
          const active =
            to === '/invoices'
              ? location.pathname.startsWith('/invoices') ||
                /^\/customers\/\d+\/invoices/.test(location.pathname)
              : location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition-[color,transform] duration-200 ${FOCUS_RING} ${
                active
                  ? 'text-indigo-600 dark:text-indigo-400 font-bold scale-105'
                  : 'text-slate-500 dark:text-slate-400 font-medium hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="text-[10px]">{label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
};

export default Navbar;
