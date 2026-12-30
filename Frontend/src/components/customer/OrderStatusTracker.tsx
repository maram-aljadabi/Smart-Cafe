import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { 
  Clock, 
  CheckCircle, 
  Coffee, 
  Bell, 
  Phone, 
  RefreshCw,
  Truck,
  Timer
} from 'lucide-react';
import { Order } from '../../App';

interface OrderStatusTrackerProps {
  order: Order;
  onCallWaiter: () => void;
  onRefresh: () => Promise<void>;
}

export function OrderStatusTracker({ order, onCallWaiter, onRefresh }: OrderStatusTrackerProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);

  // Calculate time elapsed since order was placed
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const orderTime = new Date(order.timestamp);
      const elapsed = Math.floor((now.getTime() - orderTime.getTime()) / 1000 / 60); // minutes
      setTimeElapsed(elapsed);
    }, 60000); // Update every minute

    // Initial calculation
    const now = new Date();
    const orderTime = new Date(order.timestamp);
    const elapsed = Math.floor((now.getTime() - orderTime.getTime()) / 1000 / 60);
    setTimeElapsed(elapsed);

    return () => clearInterval(timer);
  }, [order.timestamp]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setIsRefreshing(false);
    }
  };

  const getStatusProgress = () => {
    switch (order.status) {
      case 'preparing':
        return 33;
      case 'ready':
        return 66;
      case 'delivered':
        return 100;
      default:
        return 0;
    }
  };

  const getStatusIcon = (status: string, isActive: boolean) => {
    const iconClass = `w-5 h-5 ${isActive ? 'text-primary' : 'text-muted-foreground'}`;
    
    switch (status) {
      case 'preparing':
        return <Coffee className={iconClass} />;
      case 'ready':
        return <Bell className={iconClass} />;
      case 'delivered':
        return <CheckCircle className={iconClass} />;
      default:
        return <Clock className={iconClass} />;
    }
  };

  const getEstimatedTime = () => {
    const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
    const baseTime = 5; // 5 minutes base
    const itemTime = itemCount * 2; // 2 minutes per item
    return baseTime + itemTime;
  };

  const estimatedTime = getEstimatedTime();
  const isDelayed = timeElapsed > estimatedTime + 5; // 5 minute buffer

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Order Header */}
      <Card className="cafe-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-foreground">
              <Coffee className="w-5 h-5 text-primary" />
              Order #{order.orderNumber}
            </CardTitle>
            <Button
              onClick={handleRefresh}
              variant="outline"
              size="sm"
              disabled={isRefreshing}
              className="touch-target"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>Table {order.tableNumber}</span>
            <span>•</span>
            <span>{timeElapsed} minutes ago</span>
            <span>•</span>
            <span>{order.totalPrice} SAR</span>
          </div>
        </CardHeader>
      </Card>

      {/* Status Progress */}
      <Card className="cafe-card">
        <CardContent className="p-6">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg text-foreground">Order Status</h3>
              <Badge className={`status-${order.status}`}>
                {order.status}
              </Badge>
            </div>

            <Progress value={getStatusProgress()} className="w-full" />

            <div className="grid grid-cols-3 gap-4">
              {/* Preparing */}
              <div className="text-center">
                <div className={`w-12 h-12 rounded-full border-2 mx-auto mb-2 flex items-center justify-center ${
                  order.status === 'preparing' || order.status === 'ready' || order.status === 'delivered'
                    ? 'border-primary bg-primary/10' 
                    : 'border-border bg-muted'
                }`}>
                  {getStatusIcon('preparing', order.status === 'preparing' || order.status === 'ready' || order.status === 'delivered')}
                </div>
                <div className="text-sm text-foreground">Preparing</div>
                <div className="text-xs text-muted-foreground">Being made</div>
              </div>

              {/* Ready */}
              <div className="text-center">
                <div className={`w-12 h-12 rounded-full border-2 mx-auto mb-2 flex items-center justify-center ${
                  order.status === 'ready' || order.status === 'delivered'
                    ? 'border-success bg-success/10' 
                    : 'border-border bg-muted'
                }`}>
                  {getStatusIcon('ready', order.status === 'ready' || order.status === 'delivered')}
                </div>
                <div className="text-sm text-foreground">Ready</div>
                <div className="text-xs text-muted-foreground">Pick up</div>
              </div>

              {/* Delivered */}
              <div className="text-center">
                <div className={`w-12 h-12 rounded-full border-2 mx-auto mb-2 flex items-center justify-center ${
                  order.status === 'delivered'
                    ? 'border-success bg-success/10' 
                    : 'border-border bg-muted'
                }`}>
                  {getStatusIcon('delivered', order.status === 'delivered')}
                </div>
                <div className="text-sm text-foreground">Delivered</div>
                <div className="text-xs text-muted-foreground">Enjoy!</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Time Estimate */}
      <Card className={`cafe-card ${isDelayed ? 'border-warning bg-warning/5' : ''}`}>
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              isDelayed ? 'bg-warning/10' : 'bg-primary/10'
            }`}>
              <Timer className={`w-6 h-6 ${isDelayed ? 'text-warning' : 'text-primary'}`} />
            </div>
            <div className="flex-1">
              <h3 className="text-lg text-foreground">
                {isDelayed ? 'Order Delayed' : 'Estimated Time'}
              </h3>
              <p className="text-muted-foreground">
                {isDelayed 
                  ? `Your order is taking longer than expected (${estimatedTime} min estimate)`
                  : `Your order should be ready in approximately ${Math.max(0, estimatedTime - timeElapsed)} minutes`
                }
              </p>
            </div>
            {isDelayed && (
              <Button 
                onClick={onCallWaiter}
                variant="outline"
                size="sm"
                className="touch-target"
              >
                <Phone className="w-4 h-4 mr-2" />
                Call Staff
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Order Items */}
      <Card className="cafe-card">
        <CardHeader>
          <CardTitle className="text-foreground">Order Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {order.items.map((item, index) => (
              <div key={index} className="flex justify-between items-start p-3 bg-secondary rounded-lg">
                <div className="flex-1">
                  <div className="text-foreground">{item.drinkName}</div>
                  <div className="text-sm text-muted-foreground">
                    Size: {item.size}
                  </div>
                  {item.addOns.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {item.addOns.map((addOn, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {addOn}
                        </Badge>
                      ))}
                    </div>
                  )}
                  {item.specialNotes && (
                    <div className="text-xs italic text-muted-foreground mt-1">
                      Note: {item.specialNotes}
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-sm text-foreground">×{item.quantity}</div>
                  <div className="text-xs text-muted-foreground">{item.price} SAR</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="grid grid-cols-2 gap-4">
        <Button 
          onClick={onCallWaiter}
          variant="outline"
          className="h-12 touch-target"
        >
          <Phone className="w-4 h-4 mr-2" />
          Call Waiter
        </Button>
        <Button 
          onClick={handleRefresh}
          variant="outline"
          disabled={isRefreshing}
          className="h-12 touch-target"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
          Check Status
        </Button>
      </div>
    </div>
  );
}