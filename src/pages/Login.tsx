import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { loginSchema } from '../utils/schemas';
import { getApiErrorMessage } from '../utils/error';
import { Mail, LogIn, Info } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/ui/PasswordInput';
import Toast from '../components/Toast';
import type { ToastType } from '../components/Toast';

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@example.com', password: 'admin123' },
  { label: 'Usuario', email: 'user@example.com', password: 'user123' },
] as const;

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  const login = useAuthStore((state) => state.login);
  const isAuthenticated = useAuthStore((state) => state.user !== null);
  const loading = useAuthStore((state) => state.loading);

  const navigate = useNavigate();
  const location = useLocation();

  // Redirect if already authenticated
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, loading, navigate, from]);

  const handleCloseToast = useCallback(() => {
    setToast(null);
  }, []);

  const handleApplyDemoAccount = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedEmail = email.trim();
    const result = loginSchema.safeParse({ email: trimmedEmail, password });
    if (!result.success) {
      const errMsg = result.error.issues[0].message;
      setToast({ message: errMsg, type: 'error' });
      return;
    }

    setFormLoading(true);
    try {
      await login({ email: trimmedEmail, password });
      setToast({ message: '¡Inicio de sesión exitoso!', type: 'success' });
    } catch (error: unknown) {
      console.error(error);
      const errMsg = getApiErrorMessage(error, 'Error al conectar con el servidor.', {
        401: 'Credenciales inválidas. Intente nuevamente.',
      });
      setToast({ message: errMsg, type: 'error' });
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <AuthLayout subtitle="Gestiona tu equipo de forma segura">
      <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6 text-balance">Iniciar Sesión</h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="login-email" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            Correo Electrónico
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500 pointer-events-none" aria-hidden="true" />
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ejemplo@correo.com"
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white dark:bg-slate-950/50 border border-slate-300 dark:border-white/10 text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors text-sm"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="login-password" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            Contraseña
          </label>
          <PasswordInput
            id="login-password"
            name="password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            size="lg"
            required
          />
        </div>

        <button
          type="submit"
          disabled={formLoading}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 active:scale-95 transition-[background-color,box-shadow,transform] disabled:opacity-50 disabled:scale-100 disabled:pointer-events-none mt-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900"
        >
          {formLoading ? (
            <>
              <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" aria-hidden="true" />
              <span>Ingresando…</span>
            </>
          ) : (
            <>
              <LogIn className="w-5 h-5" aria-hidden="true" />
              Acceder al Sistema
            </>
          )}
        </button>
      </form>

      {/* Quick Info Credentials Box */}
      <div className="mt-6 p-4 rounded-xl bg-slate-100 dark:bg-slate-950/40 border border-slate-200 dark:border-white/5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
            <Info className="w-4 h-4" aria-hidden="true" />
            <span className="text-xs font-semibold">Cuentas de prueba</span>
          </div>
          <div className="flex items-center gap-1.5">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.label}
                type="button"
                onClick={() => handleApplyDemoAccount(account.email, account.password)}
                className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                Usar {account.label}
              </button>
            ))}
          </div>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1 font-mono">
          <p><strong className="text-slate-700 dark:text-slate-300 font-sans">Admin:</strong> admin@example.com / admin123</p>
          <p><strong className="text-slate-700 dark:text-slate-300 font-sans">Usuario:</strong> user@example.com / user123</p>
        </div>
      </div>

      <div className="mt-6 text-center">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          ¿No tienes cuenta?{' '}
          <Link
            to="/register"
            className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 font-semibold transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Regístrate ahora
          </Link>
        </p>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={handleCloseToast}
        />
      )}
    </AuthLayout>
  );
};

export default Login;
