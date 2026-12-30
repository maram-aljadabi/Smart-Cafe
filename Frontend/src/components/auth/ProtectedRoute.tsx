import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { LoginScreen } from './LoginScreen';
import { LoadingSpinner } from '../ui/LoadingSpinner';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'customer' | 'cashier' | 'admin';
  fallback?: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredRole,
  fallback 
}) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return fallback || <LoginScreen />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#fefcf8' }}>
        <div className="text-center">
          <h2 className="text-2xl mb-4" style={{ color: '#8B4513' }}>
            غير مصرح لك بالوصول
          </h2>
          <p className="text-gray-600 mb-4">
            هذه الصفحة مخصصة للمستخدمين من نوع: {requiredRole}
          </p>
          <p className="text-sm" style={{ color: '#D2691E' }}>
            دورك الحالي: {user?.role || 'غير محدد'}
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};