import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Customers = lazy(() => import('./pages/Customers'));
const Invoices = lazy(() => import('./pages/Invoices'));
const UsersList = lazy(() => import('./pages/Users'));

const AppLoader: React.FC<{ message?: string }> = ({ message = 'Cargando…' }) => (
  <div className="min-h-screen bg-slate-50 dark:bg-[#070a13] flex flex-col items-center justify-center space-y-4 transition-colors duration-300">
    <div className="w-10 h-10 rounded-full border-4 border-slate-200 dark:border-slate-700 border-t-indigo-500 animate-spin" />
    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium animate-pulse">{message}</p>
  </div>
);

const App: React.FC = () => {
  const checkSession = useAuthStore((state) => state.checkSession);
  const loading = useAuthStore((state) => state.loading);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  if (loading) {
    return <AppLoader message="Iniciando aplicación…" />;
  }

  return (
    <BrowserRouter>
      <Suspense fallback={<AppLoader />}>
        <Routes>
          {/* Public Authentication Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Secure / Protected Application Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            {/* Redirect root to dashboard */}
            <Route index element={<Navigate to="/dashboard" replace />} />

            <Route path="dashboard" element={<Dashboard />} />
            <Route path="customers" element={<Customers />} />
            <Route path="customers/:customerId/invoices" element={<Invoices />} />
            <Route path="invoices" element={<Invoices />} />

            {/* Admin only route */}
            <Route
              path="users"
              element={
                <ProtectedRoute requiredRole="ROLE_ADMIN">
                  <UsersList />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* Catch-all route redirects to dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;
