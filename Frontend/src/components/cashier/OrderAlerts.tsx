import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { 
  Bell, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  X,
  Volume2,
  VolumeX
} from 'lucide-react';
import { Order } from '../../App';
import { useNotificationPermission } from '../PWAEnhancements';

interface OrderAlertsProps {
  orders: Order[];
  onDismissAlert: (alertId: string) => void;
  onOrderAction: (orderId: string, action: string) => void;
}

interface Alert {
  id: string;
  type: 'new_order' | 'urgent' | 'ready' | 'delayed';
  orderId: string;
  orderNumber: string;
  message: string;
  timestamp: Date;
  priority: 'low' | 'medium' | 'high';
  dismissed: boolean;
}

export function OrderAlerts({ orders, onDismissAlert, onOrderAction }: OrderAlertsProps) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [lastOrderCount, setLastOrderCount] = useState(orders.length);
  const { permission } = useNotificationPermission();

  // Generate alerts based on order changes
  useEffect(() => {
    const newAlerts: Alert[] = [];

    // Check for new orders
    if (orders.length > lastOrderCount) {
      const newOrders = orders.slice(lastOrderCount);
      newOrders.forEach(order => {
        newAlerts.push({
          id: `new_${order.id}`,
          type: 'new_order',
          orderId: order.id,
          orderNumber: order.orderNumber,
          message: `New order from ${order.customerName}`,
          timestamp: new Date(),
          priority: 'high',
          dismissed: false
        });

        // Play notification sound
        if (soundEnabled) {
          playNotificationSound();
        }

        // Show browser notification
        if (permission === 'granted') {
          showBrowserNotification(`New Order #${order.orderNumber}`, {
            body: `Order from ${order.customerName} - ${order.totalPrice} SAR`,
            icon: '/icons/icon-192.png',
            tag: `order_${order.id}`
          });
        }
      });
    }

    // Check for delayed orders (more than 15 minutes in preparing)
    orders.forEach(order => {
      if (order.status === 'preparing') {
        const orderTime = new Date(order.timestamp);
        const now = new Date();
        const timeDiff = (now.getTime() - orderTime.getTime()) / (1000 * 60); // minutes

        if (timeDiff > 15) {
          const existingAlert = alerts.find(alert => 
            alert.orderId === order.id && alert.type === 'delayed'
          );

          if (!existingAlert) {
            newAlerts.push({
              id: `delayed_${order.id}`,
              type: 'delayed',
              orderId: order.id,
              orderNumber: order.orderNumber,
              message: `Order #${order.orderNumber} is delayed (${Math.round(timeDiff)} min)`,
              timestamp: new Date(),
              priority: 'medium',
              dismissed: false
            });
          }
        }
      }
    });

    // Check for orders ready for pickup
    orders.forEach(order => {
      if (order.status === 'ready') {
        const existingAlert = alerts.find(alert => 
          alert.orderId === order.id && alert.type === 'ready'
        );

        if (!existingAlert) {
          newAlerts.push({
            id: `ready_${order.id}`,
            type: 'ready',
            orderId: order.id,
            orderNumber: order.orderNumber,
            message: `Order #${order.orderNumber} ready for pickup`,
            timestamp: new Date(),
            priority: 'medium',
            dismissed: false
          });
        }
      }
    });

    if (newAlerts.length > 0) {
      setAlerts(prev => [...prev, ...newAlerts]);
    }

    setLastOrderCount(orders.length);
  }, [orders, lastOrderCount, soundEnabled, permission, alerts]);

  // Clean up dismissed and old alerts
  useEffect(() => {
    const cleanup = setInterval(() => {
      setAlerts(prev => prev.filter(alert => 
        !alert.dismissed && 
        (new Date().getTime() - alert.timestamp.getTime()) < 5 * 60 * 1000 // 5 minutes
      ));
    }, 60000); // Check every minute

    return () => clearInterval(cleanup);
  }, []);

  const playNotificationSound = () => {
    try {
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuCzvHZiTgIGGi57OmgTgULUafk77dlHgU6k9n1zn0vBSF+y/PakT0JFFK0++mmTgULUafe7bBdEAg+kdvy13QrBSk');
      audio.volume = 0.3;
      audio.play().catch(console.error);
    } catch (error) {
      console.error('Failed to play notification sound:', error);
    }
  };

  const showBrowserNotification = (title: string, options: NotificationOptions) => {
    if (permission === 'granted') {
      const notification = new Notification(title, options);
      
      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      // Auto-close after 5 seconds
      setTimeout(() => {
        notification.close();
      }, 5000);
    }
  };

  const handleDismiss = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, dismissed: true } : alert
    ));
    onDismissAlert(alertId);
  };

  const handleAction = (alert: Alert, action: string) => {
    onOrderAction(alert.orderId, action);
    handleDismiss(alert.id);
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'new_order':
        return <Bell className="w-4 h-4" />;
      case 'delayed':
        return <AlertTriangle className="w-4 h-4" />;
      case 'ready':
        return <CheckCircle className="w-4 h-4" />;
      case 'urgent':
        return <Clock className="w-4 h-4" />;
      default:
        return <Bell className="w-4 h-4" />;
    }
  };

  const getAlertColor = (type: string, priority: string) => {
    if (priority === 'high') return 'border-destructive bg-destructive/5';
    if (type === 'delayed') return 'border-warning bg-warning/5';
    if (type === 'ready') return 'border-success bg-success/5';
    return 'border-info bg-info/5';
  };

  const visibleAlerts = alerts.filter(alert => !alert.dismissed);

  if (visibleAlerts.length === 0) {
    return null;
  }

  return (
    <>
      {/* Sound Control */}
      <div className="fixed top-4 right-4 z-50">
        <Button
          onClick={() => setSoundEnabled(!soundEnabled)}
          variant="outline"
          size="sm"
          className="bg-card/90 backdrop-blur-sm"
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </Button>
      </div>

      {/* Alerts Container */}
      <div className="fixed top-16 right-4 z-40 space-y-2 max-w-sm">
        {visibleAlerts
          .sort((a, b) => {
            // Sort by priority then by timestamp
            const priorityOrder = { high: 3, medium: 2, low: 1 };
            if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
              return priorityOrder[b.priority] - priorityOrder[a.priority];
            }
            return b.timestamp.getTime() - a.timestamp.getTime();
          })
          .slice(0, 5) // Show max 5 alerts
          .map((alert) => (
            <Card 
              key={alert.id} 
              className={`${getAlertColor(alert.type, alert.priority)} shadow-lg animate-slide-in-right`}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    alert.priority === 'high' ? 'bg-destructive text-destructive-foreground' :
                    alert.type === 'delayed' ? 'bg-warning text-warning-foreground' :
                    alert.type === 'ready' ? 'bg-success text-success-foreground' :
                    'bg-info text-info-foreground'
                  }`}>
                    {getAlertIcon(alert.type)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-medium text-foreground">
                          {alert.type === 'new_order' && 'New Order'}
                          {alert.type === 'delayed' && 'Order Delayed'}
                          {alert.type === 'ready' && 'Order Ready'}
                          {alert.type === 'urgent' && 'Urgent'}
                        </h4>
                        <p className="text-xs text-muted-foreground mb-2">
                          {alert.message}
                        </p>
                      </div>
                      <Button
                        onClick={() => handleDismiss(alert.id)}
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 hover:bg-background/50"
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>

                    <div className="flex gap-1">
                      {alert.type === 'new_order' && (
                        <>
                          <Button
                            onClick={() => handleAction(alert, 'acknowledge')}
                            size="sm"
                            className="h-6 text-xs px-2"
                          >
                            Acknowledge
                          </Button>
                          <Button
                            onClick={() => handleAction(alert, 'prioritize')}
                            variant="outline"
                            size="sm"
                            className="h-6 text-xs px-2"
                          >
                            Priority
                          </Button>
                        </>
                      )}
                      
                      {alert.type === 'delayed' && (
                        <Button
                          onClick={() => handleAction(alert, 'check')}
                          size="sm"
                          className="h-6 text-xs px-2"
                        >
                          Check Order
                        </Button>
                      )}
                      
                      {alert.type === 'ready' && (
                        <Button
                          onClick={() => handleAction(alert, 'notify')}
                          size="sm"
                          className="h-6 text-xs px-2"
                        >
                          Notify Customer
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
      </div>
    </>
  );
}