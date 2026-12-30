import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Coffee, Phone, Lock, User, MapPin, ArrowLeft, AlertCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { useAuth } from '../../contexts/AuthContext';

interface SignUpScreenProps {
  onBackToLogin: () => void;
}

export const SignUpScreen: React.FC<SignUpScreenProps> = ({ onBackToLogin }) => {
  const { signUp, error: authError, clearError, isLoading } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: '',
    confirmPassword: '',
    address: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setValidationError(null);
    clearError();
  };

  const validateForm = (): string | null => {
    if (!formData.name.trim()) return 'Name is required';
    if (!formData.phone.trim()) return 'Phone number is required';
    if (!formData.password.trim()) return 'Password is required';
    if (formData.password !== formData.confirmPassword) return 'Passwords do not match';
    if (formData.password.length < 6) return 'Password must be at least 6 characters';
    if (!formData.address.trim()) return 'Address is required';
    
    // Basic phone validation - more flexible for Backend compatibility
    const phoneRegex = /^[\+]?[0-9]{10,15}$/;
    if (!phoneRegex.test(formData.phone)) {
      return 'Phone number must be 10-15 digits (e.g., +966501234567 or 0501234567)';
    }
    
    // Password complexity check removed - allow letters only, numbers only, or mixed
    
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationErr = validateForm();
    if (validationErr) {
      setValidationError(validationErr);
      return;
    }

    try {
      setIsSubmitting(true);
      setValidationError(null);
      clearError();

      // Use AuthContext signUp method
      await signUp({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
        password_confirm: formData.confirmPassword, // Add password_confirm for Backend compatibility
        address: formData.address.trim()
      });

      // If signup is successful, user will be automatically redirected by App.tsx
      // But if they want to stay on login screen instead, we can show success
      setSuccess(true);
      
    } catch (error: any) {
      // Error is handled by AuthContext
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="cafe-auth-screen min-h-screen flex items-center justify-center p-4"
        style={{ backgroundColor: '#fefcf8' }}
      >
        <Card className="w-full max-w-md" style={{ borderColor: '#D2691E' }}>
          <CardHeader className="text-center">
            <Coffee className="w-12 h-12 mx-auto mb-4" style={{ color: '#8B4513' }} />
            <CardTitle className="text-2xl" style={{ color: '#8B4513' }}>
              Account Created Successfully!
            </CardTitle>
            <CardDescription>
              Your account has been created successfully. You can now log in with your credentials.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={onBackToLogin}
              className="w-full"
              style={{ backgroundColor: '#8B4513' }}
            >
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="cafe-auth-screen min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: '#fefcf8' }}
    >
      <Card className="w-full max-w-md" style={{ borderColor: '#D2691E' }}>
        <CardHeader className="text-center">
          <Coffee className="w-12 h-12 mx-auto mb-4" style={{ color: '#8B4513' }} />
          <CardTitle className="text-2xl" style={{ color: '#8B4513' }}>
            Create New Account
          </CardTitle>
          <CardDescription>
            Sign up to get started with Smart Café
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          {(validationError || authError) && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="whitespace-pre-line">
                  {validationError || authError}
                </div>
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="+966 5XX XXX XXX"
                  value={formData.phone}
                  onChange={handleChange}
                  className="pl-10"
                  required
                  dir="ltr"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="address"
                  name="address"
                  type="text"
                  placeholder="Enter your address"
                  value={formData.address}
                  onChange={handleChange}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  className="pl-10"
                  required
                  minLength={6}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="pl-10"
                  required
                  minLength={6}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Button 
                type="submit" 
                className="w-full"
                disabled={isSubmitting}
                style={{ backgroundColor: '#8B4513' }}
              >
                {isSubmitting ? 'Creating Account...' : 'Create Account'}
              </Button>
            </div>
          </form>

          <div className="mt-6 pt-4 border-t border-gray-200">
            <Button 
              type="button" 
              variant="ghost" 
              className="w-full"
              onClick={onBackToLogin}
              style={{ color: '#D2691E' }}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Login
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};