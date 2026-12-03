import React from 'react';
import { Shield, Sun, Moon } from 'lucide-react';
import { useThemeStore } from '../store/themeStore';

interface AuthLayoutProps {
  subtitle: string;
  children: React.ReactNode;
}

/**
 * Shared authentication shell with theme toggle, decorative background, and brand header.
 */
const AuthLayout: React.FC<AuthLayoutProps> = ({ subtitle, children }) => {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  return (
    <div className="min-h-screen bg-gradient-premium relative flex items-center justify-center p-4 overflow-hidden transition-colors duration-300">
      {/* Floating Theme Toggle Switcher */}
      <button
        type="button"
        onClick={toggleTheme}
        className="fixed top-5 right-5 z-20 flex items-center justify-center w-10 h-10 rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 active:scale-95 shadow-sm transition-[background-color,transform] duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      >
        {theme === 'dark' ? (
          <Sun className="w-5 h-5 text-amber-400" aria-hidden="true" />
        ) : (
          <Moon className="w-5 h-5 text-indigo-600" aria-hidden="true" />
        )}
      </button>

      {/* Background Glows */}
      <div aria-hidden="true" className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/5 dark:bg-indigo-500/10 rounded-full blur-3xl animate-pulse-slow pointer-events-none" />
      <div
        aria-hidden="true"
        className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 dark:bg-purple-500/10 rounded-full blur-3xl animate-pulse-slow pointer-events-none"
        style={{ animationDelay: '-4s' }}
      />

      <main className="w-full max-w-md z-10">
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-xl shadow-indigo-500/25 mb-4">
            <Shield className="w-6 h-6 text-white" aria-hidden="true" />
          </div>
          <h1 translate="no" className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight text-balance">
            AGY <span className="text-indigo-600 dark:text-indigo-400">Security</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium text-center">{subtitle}</p>
        </div>

        {/* Auth Card */}
        <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-2xl relative border border-slate-200 dark:border-white/5">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AuthLayout;
