import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { registerSchema } from '../utils/schemas';
import { getApiErrorMessage } from '../utils/error';
import { Mail, UserPlus } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/ui/PasswordInput';
import Toast from '../components/Toast';
import type { ToastType } from '../components/Toast';

const Register: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);
  const redirectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const registerUser = useAuthStore((state) => state.register);
  const navigate = useNavigate();

  useEffect(() => {
    return () => {
      if (redirectTimeoutRef.current !== null) {
        clearTimeout(redirectTimeoutRef.current);
      }
    };
  }, []);

  const handleCloseToast = useCallback(() => {
    setToast(null);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedEmail = email.trim();
    const result = registerSchema.safeParse({ email: trimmedEmail, password, roles: 'ROLE_USER' });
    if (!result.success) {
      const errMsg = result.error.issues[0].message;
      setToast({ message: errMsg, type: 'error' });
      return;
    }

    setFormLoading(true);
    try {
      await registerUser({ email: trimmedEmail, password, roles: 'ROLE_USER' });
      setToast({ message: '¡Usuario registrado correctamente! Redirigiendo…', type: 'success' });

      // Delay navigation slightly so they can read the success toast
      redirectTimeoutRef.current = setTimeout(() => {
        navigate('/login');
      }, 1550);
    } catch (error: unknown) {
      console.error(error);
      const errMsg = getApiErrorMessage(error, 'Error al registrar el usuario.', {
        400: 'El correo ya está registrado.',
      });
      setToast({ message: errMsg, type: 'error' });
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <AuthLayout subtitle="Crea una nueva cuenta de acceso">
      <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6 text-balance">Registro de Usuario</h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="register-email" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            Correo Electrónico
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500 pointer-events-none" aria-hidden="true" />
            <input
              id="register-email"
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
          <label htmlFor="register-password" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            Contraseña (Mín. 6 caracteres)
          </label>
          <PasswordInput
            id="register-password"
            name="password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            size="lg"
            required
          />
        </div>

        <button
          type="submit"
          disabled={formLoading}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold shadow-lg shadow-purple-600/20 hover:shadow-purple-600/30 active:scale-95 transition-[background-color,box-shadow,transform] disabled:opacity-50 disabled:scale-100 disabled:pointer-events-none mt-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900"
        >
          {formLoading ? (
            <>
              <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" aria-hidden="true" />
              <span>Creando cuenta…</span>
            </>
          ) : (
            <>
              <UserPlus className="w-5 h-5" aria-hidden="true" />
              Crear Cuenta
            </>
          )}
        </button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          ¿Ya tienes una cuenta?{' '}
          <Link
            to="/login"
            className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 font-semibold transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Inicia sesión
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

export default Register;
