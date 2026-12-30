import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Coffee, Phone, ArrowLeft, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';

interface ForgotPasswordScreenProps {
  onBackToLogin: () => void;
}

export const ForgotPasswordScreen: React.FC<ForgotPasswordScreenProps> = ({ onBackToLogin }) => {
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const validatePhone = (phone: string): boolean => {
    const phoneRegex = /^\+966[0-9]{9}$/;
    return phoneRegex.test(phone);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!phone.trim()) {
      setError('Phone number is required');
      return;
    }

    if (!validatePhone(phone)) {
      setError('Phone number must be in format +966XXXXXXXXX');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      // Mock API call - in production, replace with actual password reset request
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Check if phone exists in system (mock check)
      const knownPhones = ['+966501234567', '+966504444444', '+966505555555'];
      if (!knownPhones.includes(phone)) {
        throw new Error('No account found with this phone number');
      }

      setSuccess(true);
      
    } catch (error: any) {
      setError(error.message || 'Failed to send reset link. Please try again.');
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
            <CheckCircle className="w-12 h-12 mx-auto mb-4" style={{ color: '#16a34a' }} />
            <CardTitle className="text-2xl" style={{ color: '#8B4513' }}>
              Reset Link Sent!
            </CardTitle>
            <CardDescription>
              A password reset link has been sent to your phone number. Please check your messages and follow the instructions.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center text-sm text-gray-600">
              <p>Didn't receive the message?</p>
              <Button
                variant="ghost"
                onClick={() => {
                  setSuccess(false);
                  setPhone('');
                }}
                className="text-sm"
                style={{ color: '#D2691E' }}
              >
                Try again
              </Button>
            </div>
            
            <Button 
              onClick={onBackToLogin}
              className="w-full"
              style={{ backgroundColor: '#8B4513' }}
            >
              Back to Login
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
            Reset Password
          </CardTitle>
          <CardDescription>
            Enter your phone number and we'll send you a reset link via SMS
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="recovery-phone">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="recovery-phone"
                  type="tel"
                  placeholder="+966 5XX XXX XXX"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setError(null);
                  }}
                  className="pl-10"
                  required
                  dir="ltr"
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
                {isSubmitting ? 'Sending Reset Link...' : 'Send Reset Link'}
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

          <div className="mt-4 text-center text-xs text-gray-500">
            <p>For demo purposes, try these phone numbers:</p>
            <p>+966501234567, +966504444444, +966505555555</p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};