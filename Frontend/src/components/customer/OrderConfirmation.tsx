import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { CheckCircle, Clock, CreditCard, Home, Download, Share, Coffee, MapPin } from 'lucide-react';
import { Order } from '../../App';

interface OrderConfirmationProps {
  order: Order;
  onBackToHome: () => void;
}

export function OrderConfirmation({ order, onBackToHome }: OrderConfirmationProps) {
  const [timeElapsed, setTimeElapsed] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const orderTime = new Date(order.timestamp);
      const elapsed = Math.floor((now.getTime() - orderTime.getTime()) / 1000 / 60);
      setTimeElapsed(elapsed);
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, [order.timestamp]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const getTax = () => {
    return Math.round(order.totalPrice * 0.15 * 100) / 100; // 15% VAT
  };

  const getSubtotal = () => {
    return order.totalPrice - getTax();
  };

  const getEstimatedReadyTime = () => {
    const readyTime = new Date(order.timestamp);
    readyTime.setMinutes(readyTime.getMinutes() + 10); // 10 minutes from order time
    return formatTime(readyTime);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Smart Café Order',
          text: `Order #${order.orderNumber} - ${order.totalPrice} SAR`,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback for browsers that don't support Web Share API
      navigator.clipboard.writeText(`Order #${order.orderNumber} - ${order.totalPrice} SAR`);
    }
  };

  const handleDownloadReceipt = () => {
    // In a real app, this would generate a PDF receipt
    const receiptData = `
SMART CAFÉ
Order Receipt

Order Number: ${order.orderNumber}
Date: ${new Date(order.timestamp).toLocaleDateString()}
Time: ${formatTime(order.timestamp)}
Customer: ${order.customerName}
${order.tableNumber ? `Table: ${order.tableNumber}` : ''}

Items:
${order.items.map(item => 
  `${item.quantity}x ${item.drinkName} (${item.size}) - ${item.price} SAR`
).join('\n')}

Subtotal: ${getSubtotal()} SAR
VAT (15%): ${getTax()} SAR
Total: ${order.totalPrice} SAR

Payment Status: ${order.paymentStatus}
Order Status: ${order.status}

Thank you for choosing Smart Café!
    `;
    
    const blob = new Blob([receiptData], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${order.orderNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-2xl mx-auto spacing-mobile">
      <Card className="cafe-card animate-fade-in-up">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-success/10 p-4 rounded-full border-2 border-success">
              <CheckCircle className="w-12 h-12 text-success" />
            </div>
          </div>
          <CardTitle className="text-2xl text-foreground mb-2">
            🎉 Order Placed Successfully!
          </CardTitle>
          <div className="space-y-2">
            <Badge className="text-lg px-4 py-2 bg-primary text-primary-foreground">
              Order #{order.orderNumber}
            </Badge>
            <p className="text-muted-foreground">
              Placed at {formatTime(order.timestamp)}
              {timeElapsed > 0 && (
                <span className="block text-xs">
                  {timeElapsed} minute{timeElapsed !== 1 ? 's' : ''} ago
                </span>
              )}
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Quick Actions */}
          <div className="flex gap-2 justify-center">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleShare}
              className="touch-target"
            >
              <Share className="w-4 h-4 mr-2" />
              Share
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleDownloadReceipt}
              className="touch-target"
            >
              <Download className="w-4 h-4 mr-2" />
              Receipt
            </Button>
          </div>

          {/* Order Details */}
          <div className="bg-secondary p-4 rounded-lg border border-border">
            <h3 className="text-lg text-foreground mb-3 flex items-center gap-2">
              <Coffee className="w-5 h-5 text-primary" />
              Order Details
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Customer:</span>
                <span className="text-foreground">{order.customerName}</span>
              </div>
              {order.tableNumber && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    Table:
                  </span>
                  <span className="text-foreground">{order.tableNumber}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Items:</span>
                <span className="text-foreground">{order.items.reduce((sum, item) => sum + item.quantity, 0)} item(s)</span>
              </div>
            </div>
          </div>

          {/* Items List */}
          <div>
            <h3 className="text-lg text-foreground mb-3">Your Order</h3>
            <div className="space-y-3">
              {order.items.map((item, index) => (
                <div 
                  key={index} 
                  className="flex justify-between items-start p-3 bg-card rounded-lg border border-border shadow-cafe"
                >
                  <div className="flex-1">
                    <h4 className="text-foreground">{item.drinkName}</h4>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {item.size}
                        </Badge>
                      </div>
                      {item.addOns.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {item.addOns.map((addOn, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {addOn}
                            </Badge>
                          ))}
                        </div>
                      )}
                      {item.specialNotes && (
                        <div className="text-xs italic bg-muted p-2 rounded">
                          "{item.specialNotes}"
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-foreground">×{item.quantity}</div>
                    <div className="text-sm text-muted-foreground">{item.price} SAR</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pricing Breakdown */}
          <div className="bg-card p-4 rounded-lg border border-border">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal:</span>
                <span className="text-foreground">{getSubtotal()} SAR</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">VAT (15%):</span>
                <span className="text-foreground">{getTax()} SAR</span>
              </div>
              <div className="border-t border-border pt-2">
                <div className="flex justify-between">
                  <span className="text-foreground">Total:</span>
                  <span className="text-lg text-foreground">{order.totalPrice} SAR</span>
                </div>
              </div>
            </div>
          </div>

          {/* Status Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-4 bg-warning/10 rounded-lg border border-warning/20">
              <Clock className="w-6 h-6 text-warning" />
              <div>
                <div className="text-sm text-warning">Order Status</div>
                <div className="text-foreground capitalize">{order.status}</div>
              </div>
            </div>
            
            <div className={`flex items-center gap-3 p-4 rounded-lg border ${
              order.paymentStatus === 'paid' 
                ? 'bg-success/10 border-success/20' 
                : 'bg-destructive/10 border-destructive/20'
            }`}>
              <CreditCard className={`w-6 h-6 ${
                order.paymentStatus === 'paid' ? 'text-success' : 'text-destructive'
              }`} />
              <div>
                <div className={`text-sm ${
                  order.paymentStatus === 'paid' ? 'text-success' : 'text-destructive'
                }`}>
                  Payment
                </div>
                <div className="text-foreground capitalize">{order.paymentStatus}</div>
              </div>
            </div>
          </div>

          {/* Payment Notice */}
          {order.paymentStatus === 'unpaid' && (
            <div className="bg-info/10 p-4 rounded-lg border border-info/20">
              <div className="flex items-start gap-3">
                <CreditCard className="w-5 h-5 text-info mt-0.5" />
                <div>
                  <h4 className="text-info mb-1">Payment Required</h4>
                  <p className="text-sm text-info">
                    Please proceed to the cashier counter to complete payment for your order. 
                    Show this order number: <strong>#{order.orderNumber}</strong>
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Estimated Time */}
          <div className="text-center p-4 bg-success/10 rounded-lg border border-success/20">
            <Clock className="w-6 h-6 text-success mx-auto mb-2" />
            <h4 className="text-success mb-1">Estimated Ready Time</h4>
            <p className="text-sm text-success">
              Your order will be ready around <strong>{getEstimatedReadyTime()}</strong>
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Preparation time: 5-10 minutes
            </p>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <Button 
              onClick={onBackToHome}
              className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground touch-target shadow-cafe hover:shadow-cafe-lg transition-all"
            >
              <Home className="w-4 h-4 mr-2" />
              Back to Menu
            </Button>
            
            <div className="text-center text-sm text-muted-foreground">
              Thank you for choosing Smart Café! ☕
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}