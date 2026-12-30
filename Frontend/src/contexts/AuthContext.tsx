import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../types/database';
import { apiService } from '../services/api';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (phone: string, password: string) => Promise<void>;
  signUp: (userData: { name: string; phone: string; password: string; password_confirm: string; address: string }) => Promise<void>;
  logout: () => void;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isAuthenticated = !!user && !!apiService.getToken();

  useEffect(() => {
    const initAuth = async () => {
      const token = apiService.getToken();
      if (token) {
        try {
          // Extract user data from stored token for demo
          const userData = localStorage.getItem('auth_user');
          if (userData) {
            const user = JSON.parse(userData);
            if (user && user.role) {
              setUser(user);
            } else {
              // Invalid user data, clear everything
              apiService.clearToken();
              localStorage.removeItem('auth_user');
            }
          } else {
            // Token exists but no user data, clear token
            apiService.clearToken();
          }
        } catch (error) {
          console.error('Token validation failed:', error);
          apiService.clearToken();
          localStorage.removeItem('auth_user');
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (phone: string, password: string) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await apiService.login({ phone, password });
      
      if (!response.user.role) {
        throw new Error('System Error: User role is not defined. Please contact administration.');
      }

      // Store user data in localStorage for persistence
      localStorage.setItem('auth_user', JSON.stringify(response.user));
      setUser(response.user);
    } catch (error: any) {
      // Improve error message handling
      let errorMessage = 'Login failed. Please check your phone number and password.';
      
      if (error.message) {
        try {
          // Try to parse JSON string
          const errorData = JSON.parse(error.message);
          if (errorData.phone) {
            errorMessage = errorData.phone;
          } else if (errorData.password) {
            errorMessage = errorData.password;
          } else {
            errorMessage = error.message;
          }
        } catch {
          // If JSON parsing fails, use the message as is
          errorMessage = error.message;
        }
      }
      
      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (userData: { name: string; phone: string; password: string; password_confirm: string; address: string }) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await apiService.signUp(userData);
      
      if (!response.user.role) {
        throw new Error('System Error: User role is not defined. Please contact administration.');
      }

      // Store user data in localStorage for persistence
      localStorage.setItem('auth_user', JSON.stringify(response.user));
      setUser(response.user);
    } catch (error: any) {
      // Improve error message handling
      let errorMessage = 'Sign up failed. Please try again.';
      
      if (error.message) {
        try {
          // Try to parse JSON string
          const errorData = JSON.parse(error.message);
          
          // Handle different error formats
          if (errorData.details) {
            // Handle detailed error format
            const errors = errorData.details;
            const errorMessages = [];
            
            if (errors.phone) {
              if (Array.isArray(errors.phone)) {
                errorMessages.push(`Phone: ${errors.phone[0]}`);
              } else {
                errorMessages.push(`Phone: ${errors.phone}`);
              }
            }
            
            if (errors.password) {
              if (Array.isArray(errors.password)) {
                errorMessages.push(`Password: ${errors.password[0]}`);
              } else {
                errorMessages.push(`Password: ${errors.password}`);
              }
            }
            
            if (errors.password_confirm) {
              if (Array.isArray(errors.password_confirm)) {
                errorMessages.push(`Password Confirm: ${errors.password_confirm[0]}`);
              } else {
                errorMessages.push(`Password Confirm: ${errors.password_confirm}`);
              }
            }
            
            if (errors.name) {
              if (Array.isArray(errors.name)) {
                errorMessages.push(`Name: ${errors.name[0]}`);
              } else {
                errorMessages.push(`Name: ${errors.name}`);
              }
            }
            
            if (errors.address) {
              if (Array.isArray(errors.address)) {
                errorMessages.push(`Address: ${errors.address[0]}`);
              } else {
                errorMessages.push(`Address: ${errors.address}`);
              }
            }
            
            errorMessage = errorMessages.join('\n');
          } else if (errorData.phone) {
            errorMessage = errorData.phone;
          } else if (errorData.password) {
            errorMessage = errorData.password;
          } else if (errorData.password_confirm) {
            errorMessage = errorData.password_confirm;
          } else {
            errorMessage = error.message;
          }
        } catch {
          // If JSON parsing fails, use the message as is
          errorMessage = error.message;
        }
      }
      
      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    apiService.logout();
    localStorage.removeItem('auth_user');
    setUser(null);
    setError(null);
  };

  const clearError = () => {
    setError(null);
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    login,
    signUp,
    logout,
    error,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};