import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { LoginScreen } from './LoginScreen';
import { SignUpScreen } from './SignUpScreen';
import { ForgotPasswordScreen } from './ForgotPasswordScreen';

type AuthView = 'login' | 'signup' | 'forgot-password';

export const AuthenticationScreen: React.FC = () => {
  const [currentView, setCurrentView] = useState<AuthView>('login');

  const handleViewChange = (view: AuthView) => {
    setCurrentView(view);
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'login':
        return (
          <LoginScreen
            onShowSignUp={() => handleViewChange('signup')}
            onShowForgotPassword={() => handleViewChange('forgot-password')}
          />
        );
      case 'signup':
        return (
          <SignUpScreen
            onBackToLogin={() => handleViewChange('login')}
          />
        );
      case 'forgot-password':
        return (
          <ForgotPasswordScreen
            onBackToLogin={() => handleViewChange('login')}
          />
        );
      default:
        return (
          <LoginScreen
            onShowSignUp={() => handleViewChange('signup')}
            onShowForgotPassword={() => handleViewChange('forgot-password')}
          />
        );
    }
  };

  return (
    <motion.div
      key={currentView}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {renderCurrentView()}
    </motion.div>
  );
};