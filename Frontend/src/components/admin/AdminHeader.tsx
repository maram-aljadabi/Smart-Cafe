import React from 'react';
import { Coffee, LogOut } from 'lucide-react';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { useAuth } from '../../contexts/AuthContext';
import { User } from '../../types/database';

interface AdminHeaderProps { user: User; }

export const AdminHeader: React.FC<AdminHeaderProps> = ({ user }) => {
  const { logout } = useAuth();
  return (
    <header className="cafe-header">
      <div className="cafe-header-inner">
        <div className="cafe-brand">
          <div className="cafe-brand-mark"><Coffee size={24} aria-hidden="true" /></div>
          <div><div className="cafe-brand-name">Smart Café</div><div className="cafe-brand-role">Administration</div></div>
        </div>
        <div className="cafe-profile">
          <div className="cafe-profile-copy">
            <strong>{user.name}</strong><small>Administration</small>
          </div>
          <Avatar><AvatarFallback className="cafe-profile-avatar">{user.name.charAt(0)}</AvatarFallback></Avatar>
          <Button variant="outline" size="icon" className="cafe-signout" onClick={logout} aria-label="Sign out" title="Sign out">
            <LogOut size={17} />
          </Button>
        </div>
      </div>
    </header>
  );
};