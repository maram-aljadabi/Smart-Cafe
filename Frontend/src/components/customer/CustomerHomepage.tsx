import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Flame, Snowflake, IceCream, Cake, Grape, ArrowLeft, LogOut, User, Moon, Sun, Phone, ClipboardList, MapPin } from 'lucide-react';
import { MenuScreen } from './MenuScreen';
import { OrderSummary } from './OrderSummary';
import { OrderConfirmation } from './OrderConfirmation';
import { OrderStatusTracker } from './OrderStatusTracker';
import { PullToRefresh } from '../PWAEnhancements';
import { User as UserType, MenuItem, Order, OrderItem } from '../../App';

interface CustomerHomepageProps {
  menuItems: MenuItem[];
  onAddOrder: (order: Omit<Order, 'id' | 'orderNumber' | 'timestamp'>) => Order;
  onLogout?: () => void;
  currentUser: UserType | null;
  isGuest: boolean;
  tableNumber?: string | null;
  onCallWaiter?: () => void;
  orders?: Order[];
}

type Screen = 'home' | 'menu' | 'checkout' | 'confirmation' | 'orders';

export function CustomerHomepage({ 
  menuItems, 
  onAddOrder, 
  onLogout, 
  currentUser, 
  isGuest,
  tableNumber,
  onCallWaiter,
  orders = []
}: CustomerHomepageProps) {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [selectedCategory, setSelectedCategory] = useState<MenuItem['category'] | null>(null);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const categories = [
    {
      id: 'hot' as const,
      name: 'Hot Drinks',
      icon: Flame,
      color: 'category-hot',
      description: 'Warm and comforting beverages'
    },
    {
      id: 'cold' as const,
      name: 'Cold Drinks',
      icon: Snowflake,
      color: 'category-cold',
      description: 'Refreshing chilled beverages'
    },
    {
      id: 'ice-blended' as const,
      name: 'Ice Blended',
      icon: IceCream,
      color: 'category-ice-blended',
      description: 'Smooth blended frozen drinks'
    },
    {
      id: 'desserts' as const,
      name: 'Desserts',
      icon: Cake,
      color: 'category-desserts',
      description: 'Sweet treats and pastries'
    },
    {
      id: 'juices' as const,
      name: 'Juices',
      icon: Grape,
      color: 'category-juices',
      description: 'Fresh fruit juices'
    }
  ];

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  const handleCategorySelect = (categoryId: MenuItem['category']) => {
    setSelectedCategory(categoryId);
    setCurrentScreen('menu');
  };

  const handleAddToCart = (item: OrderItem) => {
    setCart(prev => {
      const existingItem = prev.find(cartItem => 
        cartItem.drinkId === item.drinkId && 
        cartItem.size === item.size &&
        JSON.stringify(cartItem.addOns) === JSON.stringify(item.addOns)
      );

      if (existingItem) {
        return prev.map(cartItem => 
          cartItem === existingItem 
            ? { ...cartItem, quantity: cartItem.quantity + item.quantity }
            : cartItem
        );
      } else {
        return [...prev, { ...item, id: Date.now().toString() }];
      }
    });
  };

  const handleCheckout = () => {
    setCurrentScreen('checkout');
  };

  const handlePlaceOrder = (customerName: string, tableNumber?: string) => {
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    const order = onAddOrder({
      customerName,
      tableNumber,
      items: cart,
      status: 'preparing',
      paymentStatus: 'unpaid',
      totalPrice,
      customerId: currentUser?.id
    });

    setLastOrder(order);
    setCart([]);
    setCurrentScreen('confirmation');
  };

  const handleBackToHome = () => {
    setCurrentScreen('home');
    setSelectedCategory(null);
  };

  const handleRefreshOrders = async () => {
    // In a real app, this would fetch fresh order data
    await new Promise(resolve => setTimeout(resolve, 1000));
  };

  const getCurrentOrder = () => {
    return orders.find(order => 
      order.status === 'preparing' || order.status === 'ready'
    );
  };

  const getTotalItems = () => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  };

  const renderHeader = () => (
    <div className="bg-card border-b border-border spacing-mobile-sm flex items-center justify-between shadow-cafe">
      {currentScreen !== 'home' && (
        <Button 
          variant="ghost" 
          size="sm"
          onClick={handleBackToHome}
          className="text-muted-foreground hover:text-foreground hover:bg-secondary touch-target"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </Button>
      )}
      
      <div className="flex-1 text-center">
        <h1 className="text-xl text-foreground">Smart Café</h1>
        {tableNumber && (
          <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
            <MapPin className="w-3 h-3" />
            Table {tableNumber}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleDarkMode}
          className="text-muted-foreground hover:text-foreground hover:bg-secondary touch-target"
        >
          {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </Button>

        {orders.length > 0 && currentScreen === 'home' && (
          <Button 
            size="sm"
            variant="outline"
            onClick={() => setCurrentScreen('orders')}
            className="touch-target"
          >
            <ClipboardList className="w-4 h-4 mr-1" />
            Orders
          </Button>
        )}

        {cart.length > 0 && currentScreen !== 'checkout' && currentScreen !== 'confirmation' && (
          <Button 
            size="sm"
            onClick={handleCheckout}
            className="bg-primary hover:bg-primary/90 text-primary-foreground touch-target"
          >
            Cart ({getTotalItems()})
          </Button>
        )}

        {onCallWaiter && currentScreen === 'home' && (
          <Button 
            size="sm"
            variant="outline"
            onClick={onCallWaiter}
            className="touch-target"
          >
            <Phone className="w-4 h-4" />
          </Button>
        )}
        
        {onLogout && (
          <Button 
            variant="ghost" 
            size="sm"
            onClick={onLogout}
            className="text-muted-foreground hover:text-foreground hover:bg-secondary touch-target"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  );

  const renderWelcome = () => (
    <div className="text-center mb-8 animate-fade-in-up">
      {currentUser ? (
        <div className="space-y-2">
          <div className="flex items-center justify-center gap-2 text-primary">
            <User className="w-5 h-5" />
            <span>Welcome back, {currentUser.name.split(' ')[0]}!</span>
          </div>
          <h2 className="text-2xl text-foreground">What would you like to drink today?</h2>
        </div>
      ) : (
        <div className="space-y-2">
          <Badge variant="secondary" className="mb-2">Guest Mode</Badge>
          <h2 className="text-2xl text-foreground">What would you like to drink today?</h2>
        </div>
      )}
    </div>
  );

  if (currentScreen === 'menu' && selectedCategory) {
    return (
      <div className="min-h-screen bg-background">
        {renderHeader()}
        <MenuScreen 
          category={selectedCategory}
          menuItems={menuItems.filter(item => item.category === selectedCategory && item.available)}
          onAddToCart={handleAddToCart}
        />
      </div>
    );
  }

  if (currentScreen === 'checkout') {
    return (
      <div className="min-h-screen bg-background">
        {renderHeader()}
        <OrderSummary 
          cart={cart}
          onUpdateCart={setCart}
          onPlaceOrder={handlePlaceOrder}
          isGuest={isGuest}
          customerName={currentUser?.name}
        />
      </div>
    );
  }

  if (currentScreen === 'confirmation' && lastOrder) {
    return (
      <div className="min-h-screen bg-background">
        {renderHeader()}
        <OrderConfirmation 
          order={lastOrder}
          onBackToHome={handleBackToHome}
        />
      </div>
    );
  }

  if (currentScreen === 'orders') {
    const currentOrder = getCurrentOrder();
    
    return (
      <div className="min-h-screen bg-background">
        {renderHeader()}
        <PullToRefresh onRefresh={handleRefreshOrders}>
          <div className="max-w-4xl mx-auto spacing-mobile">
            {currentOrder ? (
              <OrderStatusTracker 
                order={currentOrder}
                onCallWaiter={onCallWaiter || (() => {})}
                onRefresh={handleRefreshOrders}
              />
            ) : (
              <Card className="cafe-card text-center p-8">
                <CardContent>
                  <ClipboardList className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg text-foreground mb-2">No Active Orders</h3>
                  <p className="text-muted-foreground mb-4">
                    You don't have any active orders right now
                  </p>
                  <Button onClick={handleBackToHome}>
                    Start Ordering
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </PullToRefresh>
      </div>
    );
  }

  // Home screen
  return (
    <div className="min-h-screen bg-background">
      {renderHeader()}
      
      <PullToRefresh onRefresh={handleRefreshOrders}>
        <div className="max-w-4xl mx-auto spacing-mobile">
          {/* Active Order Alert */}
          {getCurrentOrder() && (
            <Card className="cafe-card border-primary/20 bg-primary/5 mb-6">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <ClipboardList className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-foreground">Order in Progress</h4>
                      <p className="text-xs text-muted-foreground">
                        Order #{getCurrentOrder()?.orderNumber} • {getCurrentOrder()?.status}
                      </p>
                    </div>
                  </div>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => setCurrentScreen('orders')}
                  >
                    View Status
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {renderWelcome()}
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {categories.map((category) => {
            const IconComponent = category.icon;
            const categoryItems = menuItems.filter(item => item.category === category.id && item.available);
            
            return (
              <Card 
                key={category.id}
                className="cafe-card cursor-pointer group"
                onClick={() => handleCategorySelect(category.id)}
              >
                <div className="relative p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-lg ${category.color}`}>
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {categoryItems.length} items
                    </Badge>
                  </div>
                  
                  <div>
                    <h3 className="text-lg text-foreground mb-2 group-hover:text-primary transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">{category.description}</p>
                  </div>

                  {/* Popular items preview */}
                  <div className="mt-4 space-y-1">
                    {categoryItems.slice(0, 2).map((item) => (
                      <div key={item.id} className="text-xs text-muted-foreground flex justify-between">
                        <span>{item.name}</span>
                        <span>{item.basePrice} SAR</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {currentUser && (
          <div className="cafe-card p-6">
            <h3 className="text-lg text-foreground mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              Recommended for you
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {menuItems.slice(0, 3).map((item) => (
                <div key={item.id} className="flex items-center gap-3 p-3 bg-secondary rounded-lg">
                  <img 
                    src={item.image} 
                    alt={item.name}
                    className="w-12 h-12 rounded-lg object-cover shadow-cafe"
                    loading="lazy"
                  />
                  <div className="flex-1">
                    <h4 className="text-sm text-foreground">{item.name}</h4>
                    <p className="text-xs text-muted-foreground">{item.basePrice} SAR</p>
                  </div>
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="text-xs touch-target"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCategorySelect(item.category);
                    }}
                  >
                    Order
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

          {/* Quick actions for table service */}
          {tableNumber && onCallWaiter && (
            <div className="mt-8">
              <Card className="cafe-card">
                <CardContent className="p-4">
                  <h3 className="text-lg text-foreground mb-4">Need Assistance?</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <Button 
                      variant="outline" 
                      onClick={onCallWaiter}
                      className="h-12 touch-target"
                    >
                      <Phone className="w-4 h-4 mr-2" />
                      Call Waiter
                    </Button>
                    <Button 
                      variant="outline"
                      className="h-12 touch-target"
                      onClick={() => window.open('tel:+966123456789')}
                    >
                      <Phone className="w-4 h-4 mr-2" />
                      Call Café
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Quick stats for guests */}
          {isGuest && (
            <div className="mt-8 text-center">
              <div className="inline-flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-success rounded-full"></div>
                  <span>{menuItems.filter(item => item.available).length} drinks available</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-accent rounded-full"></div>
                  <span>Fresh ingredients daily</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span>Fast preparation</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </PullToRefresh>
    </div>
  );
}