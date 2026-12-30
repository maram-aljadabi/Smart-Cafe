import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Coffee, Phone, Lock, AlertCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { useAuth } from '../../contexts/AuthContext';

interface LoginScreenProps {
  onSuccess?: () => void;
  onShowSignUp?: () => void;
  onShowForgotPassword?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onSuccess, onShowSignUp, onShowForgotPassword }) => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');

  const { login, error, clearError, isLoading } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear any previous local errors
    setLocalError('');
    clearError();
    
    // Validate fields
    if (!phone.trim()) {
      setLocalError('Phone number is required');
      return;
    }
    
    if (!password.trim()) {
      setLocalError('Password is required');
      return;
    }

    try {
      setIsSubmitting(true);
      await login(phone.trim(), password);
      onSuccess?.();
    } catch (error) {
      console.error('Login failed:', error); // Debug log
      // Error is handled by AuthContext
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = () => {
    onShowForgotPassword?.();
  };



  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="cafe-auth-screen cafe-auth-login"
      style={{ backgroundColor: '#fefcf8' }}
    >
            <aside className="cafe-auth-brand">
        <div className="cafe-brand-mark"><Coffee size={36} aria-hidden="true" /></div>
        <h1>Smart Café</h1>
        <p>Order your favorites, manage the cash desk, and keep café operations connected.</p>
      </aside>
      <Card className="w-full max-w-md" style={{ borderColor: '#D2691E' }}>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl" style={{ color: '#8B4513' }}>
            Sign in
          </CardTitle>
          <CardDescription>
            Access your café workspace
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          {(error || localError) && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error || localError}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="Phone number (e.g., 1111)"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (localError) setLocalError(''); // Clear error when typing
                  }}
                  className="pl-10"
                  dir="ltr"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (localError) setLocalError(''); // Clear error when typing
                  }}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Button 
                type="submit" 
                className="w-full"
                disabled={isSubmitting || isLoading || !phone.trim() || !password.trim()}
                style={{ backgroundColor: '#8B4513' }}
              >
                {isSubmitting || isLoading ? 'Signing In...' : 'Sign In'}
              </Button>
              
              <div className="flex justify-between text-sm">
                <Button 
                  type="button" 
                  variant="ghost" 
                  className="text-sm p-0 h-auto"
                  onClick={handleForgotPassword}
                  style={{ color: '#D2691E' }}
                >
                  Forgot Password?
                </Button>
                
                <Button 
                  type="button" 
                  variant="ghost" 
                  className="text-sm p-0 h-auto"
                  onClick={() => onShowSignUp?.()}
                  style={{ color: '#D2691E' }}
                >
                  Create Account
                </Button>
              </div>
            </div>
          </form>

          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="text-center text-sm text-gray-600 space-y-3">
              <p>Demo accounts for testing:</p>
              <div className="space-y-2">
                <div className="flex gap-2 justify-center flex-wrap">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setPhone('1111');
                      setPassword('1234');
                      setLocalError('');
                      clearError();
                    }}
                    disabled={isSubmitting || isLoading}
                    className="text-xs"
                  >
                    Customer
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setPhone('2222');
                      setPassword('1234');
                      setLocalError('');
                      clearError();
                    }}
                    disabled={isSubmitting || isLoading}
                    className="text-xs"
                  >
                    Cashier
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setPhone('3333');
                      setPassword('1234');
                      setLocalError('');
                      clearError();
                    }}
                    disabled={isSubmitting || isLoading}
                    className="text-xs"
                  >
                    Admin
                  </Button>
                </div>
                <div className="text-xs space-y-1 text-gray-500">
                  <p>Click buttons above to auto-fill credentials</p>
                  <p style={{ color: '#D2691E' }}>Password: 1234 for all accounts</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};