import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore, hasUserRole } from '../store/authStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRole }) => {
  const isAuthenticated = useAuthStore((state) => state.user !== null);
  const loading = useAuthStore((state) => state.loading);
  const hasRequiredRole = useAuthStore((state) =>
    requiredRole ? hasUserRole(state.user, requiredRole) : true
  );
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center">
        {/* Loading Spinner */}
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-slate-200 dark:border-slate-800" />
          <div className="absolute inset-0 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
        </div>
        <p className="mt-4 text-slate-500 dark:text-slate-400 font-medium animate-pulse text-sm">
          Cargando sesión segura…
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Save the current location to redirect back after successful login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!hasRequiredRole) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
