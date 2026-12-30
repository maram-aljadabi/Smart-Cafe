import React from 'react';
import { Coffee } from 'lucide-react';
import { motion } from 'framer-motion';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  size = 'md', 
  text = 'جارِ التحميل...' 
}) => {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#fefcf8' }}>
      <div className="text-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className={`mx-auto mb-4 ${sizeClasses[size]}`}
          style={{ color: '#8B4513' }}
        >
          <Coffee className="w-full h-full" />
        </motion.div>
        <p className="text-sm text-gray-600">{text}</p>
      </div>
    </div>
  );
};