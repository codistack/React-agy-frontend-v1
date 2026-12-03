import React, { useState, useEffect } from 'react';
import type { UserDto, UserCreateDto } from '../../types';
import { userCreateSchema, userUpdateSchema } from '../../utils/schemas';
import { getApiErrorMessage, getApiFieldErrors } from '../../utils/error';
import { Save, Mail, ShieldAlert } from 'lucide-react';
import { Modal, ModalHeader, ModalFooter } from '../ui/Modal';
import PasswordInput from '../ui/PasswordInput';

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (user: UserCreateDto & { id?: number }) => Promise<void>;
  user?: UserDto | null;
}

const FIELD_INPUT_IDS: Record<string, string> = {
  email: 'usr-email',
  password: 'usr-password',
  roles: 'usr-roles',
};

const UserModal: React.FC<UserModalProps> = ({ isOpen, onClose, onSave, user }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roles, setRoles] = useState('ROLE_USER');

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user) {
      setEmail(user.email || '');
      setPassword(''); // Always reset password field on edit
      setRoles(user.roles || 'ROLE_USER');
    } else {
      setEmail('');
      setPassword('');
      setRoles('ROLE_USER');
    }
    setErrors({});
  }, [user, isOpen]);

  const clearFieldError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validateForm = (): boolean => {
    const data = {
      email: email.trim(),
      roles,
      password: password || undefined,
    };

    const schema = user ? userUpdateSchema : userCreateSchema;
    const result = schema.safeParse(data);

    if (!result.success) {
      const newErrors: Record<string, string> = {};
      let firstInvalidField: string | null = null;
      result.error.issues.forEach((issue) => {
        const path = issue.path[0] as string;
        if (!newErrors[path]) {
          newErrors[path] = issue.message;
          if (!firstInvalidField) {
            firstInvalidField = path;
          }
        }
      });
      setErrors(newErrors);
      if (firstInvalidField && FIELD_INPUT_IDS[firstInvalidField]) {
        document.getElementById(FIELD_INPUT_IDS[firstInvalidField])?.focus();
      }
      return false;
    }

    setErrors({});
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setErrors({});

    try {
      const payload: UserCreateDto & { id?: number } = {
        email: email.trim(),
        roles,
      };

      if (password) {
        payload.password = password;
      }

      if (user?.id) {
        payload.id = user.id;
      }

      await onSave(payload);
    } catch (err: unknown) {
      console.error('UserModal save error:', err);
      const fieldErrors = getApiFieldErrors(err);
      if (fieldErrors) {
        setErrors(fieldErrors);
      } else {
        setErrors({
          general: getApiErrorMessage(err, 'Ocurrió un error al guardar el usuario.', {
            400: 'El correo electrónico ingresado ya está registrado.',
          }),
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <ModalHeader>{user ? 'Editar Usuario' : 'Añadir Usuario'}</ModalHeader>

      {errors.general && (
        <div
          role="alert"
          aria-live="polite"
          className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 dark:text-rose-400 text-xs font-semibold"
        >
          {errors.general}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="usr-email" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            Correo Electrónico
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500 pointer-events-none" aria-hidden="true" />
            <input
              id="usr-email"
              name="email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError('email');
              }}
              placeholder="usuario@correo.com"
              aria-invalid={Boolean(errors.email) || undefined}
              aria-describedby={errors.email ? 'usr-email-error' : undefined}
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-950/40 border ${
                errors.email ? 'border-rose-500/60' : 'border-slate-300 dark:border-white/10'
              } text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors text-sm`}
              required
            />
          </div>
          {errors.email && (
            <p id="usr-email-error" aria-live="polite" className="text-rose-500 dark:text-rose-400 text-xs mt-1 font-medium">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="usr-password" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            Contraseña {user ? '(Opcional)' : ''}
          </label>
          <PasswordInput
            id="usr-password"
            name="password"
            value={password}
            onChange={(val) => {
              setPassword(val);
              clearFieldError('password');
            }}
            autoComplete="new-password"
            hasError={Boolean(errors.password)}
            describedBy={errors.password ? 'usr-password-error' : undefined}
            size="md"
          />
          {user && (
            <p className="text-slate-400 dark:text-slate-500 text-[11px] mt-1 italic">
              Deja la contraseña en blanco si no deseas cambiarla.
            </p>
          )}
          {errors.password && (
            <p id="usr-password-error" aria-live="polite" className="text-rose-500 dark:text-rose-400 text-xs mt-1 font-medium">
              {errors.password}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="usr-roles" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            Roles del Sistema
          </label>
          <div className="relative">
            <ShieldAlert className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500 pointer-events-none" aria-hidden="true" />
            <select
              id="usr-roles"
              name="roles"
              value={roles}
              onChange={(e) => setRoles(e.target.value)}
              className="w-full pl-10 pr-8 py-2.5 rounded-xl bg-white dark:bg-slate-950/40 border border-slate-300 dark:border-white/10 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors text-sm appearance-none cursor-pointer"
            >
              <option value="ROLE_USER" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                Usuario (ROLE_USER)
              </option>
              <option value="ROLE_USER,ROLE_ADMIN" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                Administrador (ROLE_USER, ROLE_ADMIN)
              </option>
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-500 w-0 h-0" aria-hidden="true" />
          </div>
        </div>

        <ModalFooter>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold border border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-white/5 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:pointer-events-none transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" aria-hidden="true" />
                <span>Guardando…</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" aria-hidden="true" />
                Guardar Usuario
              </>
            )}
          </button>
        </ModalFooter>
      </form>
    </Modal>
  );
};

export default UserModal;
