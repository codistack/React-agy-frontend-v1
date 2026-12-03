import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

const Layout: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070a13] flex flex-col relative overflow-x-hidden transition-colors duration-300">
      {/* Skip Link for Keyboard Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-indigo-600 focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        Saltar al contenido principal
      </a>

      {/* Decorative Radial Background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(99,102,241,0.05)_0%,rgba(0,0,0,0)_50%)] dark:bg-[radial-gradient(circle_at_50%_0%,rgba(99,102,241,0.12)_0%,rgba(0,0,0,0)_50%)] pointer-events-none z-0"
      />

      {/* Navbar header */}
      <Navbar />

      {/* Main Content Area */}
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-24 md:pb-10 relative z-10 focus:outline-none"
      >
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-white/5 pt-6 pb-24 md:pb-6 text-center text-xs text-slate-500 relative z-10 bg-slate-100/50 dark:bg-slate-950/20 backdrop-blur-sm transition-colors duration-300">
        <p>© 2026 <span translate="no">AGY Fullstack Core</span>. Todos los derechos reservados. Desarrollado con React 19 y Tailwind CSS v4.</p>
      </footer>
    </div>
  );
};

export default Layout;
