import React from 'react';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AuthenticationScreen } from './components/auth/AuthenticationScreen';
import { CustomerDashboard } from './components/customer/CustomerDashboard';
import { CashierDashboard } from './components/cashier/CashierDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { LoadingSpinner } from './components/ui/LoadingSpinner';

const AppContent: React.FC = () => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner text="Loading application..." />;
  }

  // No authentication required - show login
  if (!isAuthenticated) {
    return <AuthenticationScreen />;
  }

  // Role-based routing
  switch (user?.role) {
    case 'customer':
      return (
        <ProtectedRoute requiredRole="customer">
          <CustomerDashboard />
        </ProtectedRoute>
      );
    
    case 'cashier':
      return (
        <ProtectedRoute requiredRole="cashier">
          <CashierDashboard />
        </ProtectedRoute>
      );
    
    case 'admin':
      return (
        <ProtectedRoute requiredRole="admin">
          <AdminDashboard />
        </ProtectedRoute>
      );
    
    default:
      // Unknown role - show error and allow re-login
      return (
        <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#fefcf8' }}>
          <div className="text-center">
            <h2 className="text-2xl mb-4" style={{ color: '#8B4513' }}>
              System Error
            </h2>
            <p className="text-gray-600 mb-4">
              User role is undefined or invalid
            </p>
            <p className="text-sm mb-6" style={{ color: '#D2691E' }}>
              Current role: {user?.role || 'Undefined'}
            </p>
            <AuthenticationScreen />
          </div>
        </div>
      );
  }
};

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen" style={{ backgroundColor: '#fefcf8' }}>
        <AppContent />
        <Toaster 
          position="top-center"
          richColors
          closeButton
          duration={4000}
        />
      </div>
    </AuthProvider>
  );
}