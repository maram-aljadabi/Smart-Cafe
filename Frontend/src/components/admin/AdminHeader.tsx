import React from 'react';
import { motion } from 'framer-motion';
import { Coffee, LogOut, Bell, Settings, Shield } from 'lucide-react';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Badge } from '../ui/badge';
import { useAuth } from '../../contexts/AuthContext';
import { User } from '../../types/database';

interface AdminHeaderProps {
  user: User;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({ user }) => {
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
        <div className="flex items-center gap-3">
          <Coffee className="w-8 h-8" style={{ color: '#8B4513' }} />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl" style={{ color: '#8B4513' }}>
                Smart Café
              </span>
              <Badge className="bg-red-100 text-red-700 text-xs">
                <Shield className="w-3 h-3 mr-1" />
                Admin
              </Badge>
            </div>
            <span className="text-sm text-gray-600">Management Dashboard</span>
          </div>
        </div>

        {/* Navigation - Desktop */}
        <nav className="hidden md:flex items-center gap-6">
          <Button variant="ghost" style={{ color: '#8B4513' }}>
            Reports
          </Button>
          <Button variant="ghost" style={{ color: '#8B4513' }}>
            Backup
          </Button>
          <Button variant="ghost" style={{ color: '#8B4513' }}>
            Support
          </Button>
        </nav>

        {/* User Info and Actions */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs bg-red-500">
              3
            </Badge>
          </Button>
          
          {/* Settings */}
          <Button variant="ghost" size="icon">
            <Settings className="h-5 w-5" />
          </Button>

          {/* User Info */}
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm" style={{ color: '#8B4513' }}>{user.name}</p>
              <div className="flex items-center gap-1">
                <p className="text-xs text-gray-600">System Admin</p>
                <Shield className="w-3 h-3 text-red-500" />
              </div>
            </div>
            
            <Avatar>
              <AvatarFallback style={{ backgroundColor: '#8B4513', color: 'white' }}>
                {user.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Logout */}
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