import React from 'react';
import { motion } from 'framer-motion';
import { Coffee, LogOut, Bell, Settings } from 'lucide-react';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { useAuth } from '../../contexts/AuthContext';
import { User } from '../../types/database';

interface CashierHeaderProps {
  user: User;
}

export const CashierHeader: React.FC<CashierHeaderProps> = ({ user }) => {
  const { logout } = useAuth();

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 border-b"
      style={{ backgroundColor: '#fefcf8', borderColor: '#D2691E' }}
    >
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <Coffee className="w-8 h-8" style={{ color: '#8B4513' }} />
          <div>
            <span className="text-xl" style={{ color: '#8B4513' }}>
              Smart Café
            </span>
            <span className="text-sm text-gray-600 block">Cashier System</span>
          </div>
        </div>

        {/* User Info and Actions */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon">
            <Bell className="h-5 w-5" />
          </Button>
          
          <Button variant="ghost" size="icon">
            <Settings className="h-5 w-5" />
          </Button>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm" style={{ color: '#8B4513' }}>{user.name}</p>
              <p className="text-xs text-gray-600">Cashier</p>
            </div>
            
            <Avatar>
              <AvatarFallback style={{ backgroundColor: '#8B4513', color: 'white' }}>
                {user.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={logout}
            className="text-red-600 border-red-200 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </motion.header>
  );
};