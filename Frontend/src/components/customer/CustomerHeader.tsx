import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Coffee, ShoppingCart, User, Menu, X, History, Settings, LogOut, Brain } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '../ui/sheet';
import { useAuth } from '../../contexts/AuthContext';
import { User as UserType } from '../../types/database';

interface CustomerHeaderProps {
  user: UserType;
  cartItemsCount: number;
  onCartClick: () => void;
  onNavigate?: (screen: 'menu' | 'orders' | 'settings' | 'recommendations') => void;
  onRecommendationsClick?: () => void;
  currentScreen?: string;
}

export const CustomerHeader: React.FC<CustomerHeaderProps> = ({
  user,
  cartItemsCount,
  onCartClick,
  onNavigate,
  onRecommendationsClick,
  currentScreen = 'menu'
}) => {
  const { logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const menuItems = [
    { label: 'Home', icon: Coffee, href: '#home' },
    { label: 'AI Recommendations', icon: Brain, href: '#recommendations' },
    { label: 'Order History', icon: History, href: '#orders' },
    { label: 'Settings', icon: Settings, href: '#settings' },
  ];

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
  };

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
          <span className="text-xl" style={{ color: '#8B4513' }}>
            Smart Café
          </span>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <Button 
            variant={currentScreen === 'menu' ? 'default' : 'ghost'} 
            style={{ 
              color: currentScreen === 'menu' ? 'white' : '#8B4513',
              backgroundColor: currentScreen === 'menu' ? '#8B4513' : 'transparent'
            }}
            onClick={() => onNavigate?.('menu')}
          >
            Menu
          </Button>
          <Button 
            variant={currentScreen === 'recommendations' ? 'default' : 'ghost'} 
            style={{ 
              color: currentScreen === 'recommendations' ? 'white' : '#8B4513',
              backgroundColor: currentScreen === 'recommendations' ? '#8B4513' : 'transparent'
            }}
            onClick={() => onNavigate?.('recommendations')}
            className="flex items-center gap-2"
          >
            <Brain className="h-4 w-4" />
            AI Recommendations
          </Button>
          <Button 
            variant={currentScreen === 'orders' ? 'default' : 'ghost'} 
            style={{ 
              color: currentScreen === 'orders' ? 'white' : '#8B4513',
              backgroundColor: currentScreen === 'orders' ? '#8B4513' : 'transparent'
            }}
            onClick={() => onNavigate?.('orders')}
          >
            Order History
          </Button>
          <Button variant="ghost" style={{ color: '#8B4513' }}>
            Offers
          </Button>
        </nav>

        {/* Right Side */}
        <div className="flex items-center gap-3">
          {/* Cart Button */}
          <Button
            variant="outline"
            size="icon"
            className="relative"
            onClick={onCartClick}
            style={{ borderColor: '#D2691E' }}
          >
            <ShoppingCart className="h-5 w-5" />
            {cartItemsCount > 0 && (
              <Badge 
                className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
                style={{ backgroundColor: '#D2691E' }}
              >
                {cartItemsCount}
              </Badge>
            )}
          </Button>

          {/* User Menu - Desktop */}
          <div className="hidden md:flex items-center gap-3">
            <span className="text-sm" style={{ color: '#8B4513' }}>
              {user.name}
            </span>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" style={{ borderColor: '#D2691E' }}>
                  <Avatar className="h-6 w-6">
                    <AvatarFallback style={{ backgroundColor: '#8B4513', color: 'white' }}>
                      {user.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Profile</SheetTitle>
                </SheetHeader>
                <div className="mt-6 space-y-4">
                  <div className="text-center">
                    <Avatar className="h-16 w-16 mx-auto mb-4">
                      <AvatarFallback style={{ backgroundColor: '#8B4513', color: 'white' }}>
                        {user.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="text-lg" style={{ color: '#8B4513' }}>{user.name}</h3>
                    <p className="text-sm text-gray-600">{user.phone}</p>
                    <p className="text-sm text-gray-600">{user.address}</p>
                  </div>
                  
                  <div className="space-y-2">
                    {menuItems.map((item) => (
                      <Button
                        key={item.label}
                        variant="ghost"
                        className="w-full justify-start"
                        onClick={() => {
                          if (item.label === 'Order History') {
                            onNavigate?.('orders');
                          } else if (item.label === 'Home') {
                            onNavigate?.('menu');
                          } else if (item.label === 'AI Recommendations') {
                            onNavigate?.('recommendations');
                          }
                        }}
                      >
                        <item.icon className="h-4 w-4 ml-2" />
                        {item.label}
                      </Button>
                    ))}
                    
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-red-600"
                      onClick={handleLogout}
                    >
                      <LogOut className="h-4 w-4 ml-2" />
                      Logout
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Mobile Menu */}
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger asChild>
              <Button 
                variant="outline" 
                size="icon" 
                className="md:hidden"
                style={{ borderColor: '#D2691E' }}
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <div className="flex items-center justify-between">
                  <SheetTitle>Menu</SheetTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </SheetHeader>
              
              <div className="mt-6 space-y-4">
                {/* User Info */}
                <div className="text-center pb-4 border-b">
                  <Avatar className="h-16 w-16 mx-auto mb-4">
                    <AvatarFallback style={{ backgroundColor: '#8B4513', color: 'white' }}>
                      {user.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <h3 className="text-lg" style={{ color: '#8B4513' }}>{user.name}</h3>
                  <p className="text-sm text-gray-600">{user.phone}</p>
                </div>

                {/* Navigation */}
                <div className="space-y-2">
                  {menuItems.map((item) => (
                    <Button
                      key={item.label}
                      variant="ghost"
                      className="w-full justify-start"
                      onClick={() => {
                        if (item.label === 'Order History') {
                          onNavigate?.('orders');
                        } else if (item.label === 'Home') {
                          onNavigate?.('menu');
                        }
                        setIsMenuOpen(false);
                      }}
                    >
                      <item.icon className="h-4 w-4 ml-2" />
                      {item.label}
                    </Button>
                  ))}
                  
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-red-600"
                    onClick={handleLogout}
                  >
                    <LogOut className="h-4 w-4 ml-2" />
                    Logout
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </motion.header>
  );
};