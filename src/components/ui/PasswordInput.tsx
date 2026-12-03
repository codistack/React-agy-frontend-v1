import React, { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';

type InputSize = 'md' | 'lg';

interface PasswordInputProps {
  id: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: 'current-password' | 'new-password';
  placeholder?: string;
  required?: boolean;
  hasError?: boolean;
  describedBy?: string;
  size?: InputSize;
}

const SIZE_STYLES: Record<InputSize, { input: string; icon: string }> = {
  md: { input: 'pl-10 pr-10 py-2.5', icon: 'left-3 w-4 h-4' },
  lg: { input: 'pl-11 pr-11 py-3', icon: 'left-3 w-5 h-5' },
};

/**
 * Password input with an accessible visibility toggle button.
 */
const PasswordInput: React.FC<PasswordInputProps> = ({
  id,
  name = 'password',
  value,
  onChange,
  autoComplete = 'current-password',
  placeholder = '••••••••',
  required = false,
  hasError = false,
  describedBy,
  size = 'md',
}) => {
  const [visible, setVisible] = useState(false);
  const styles = SIZE_STYLES[size];

  return (
    <div className="relative">
      <Lock
        className={`absolute top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none ${styles.icon}`}
        aria-hidden="true"
      />
      <input
        id={id}
        name={name}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        aria-invalid={hasError || undefined}
        aria-describedby={describedBy}
        className={`w-full ${styles.input} rounded-xl bg-white dark:bg-slate-950/50 border ${
          hasError ? 'border-rose-500/60' : 'border-slate-300 dark:border-white/10'
        } text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors text-sm`}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        aria-pressed={visible}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        {visible ? (
          <EyeOff className="w-4 h-4" aria-hidden="true" />
        ) : (
          <Eye className="w-4 h-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
};

export default PasswordInput;
