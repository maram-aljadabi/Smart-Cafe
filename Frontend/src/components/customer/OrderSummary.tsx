import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Separator } from '../ui/separator';
import { Badge } from '../ui/badge';
import { Trash2, Plus, Minus, ShoppingCart, CreditCard, MapPin } from 'lucide-react';
import { OrderItem } from '../../App';

interface OrderSummaryProps {
  cart: OrderItem[];
  onUpdateCart: (cart: OrderItem[]) => void;
  onPlaceOrder: (customerName: string, tableNumber?: string) => void;
  isGuest: boolean;
  customerName?: string;
}

export function OrderSummary({ 
  cart, 
  onUpdateCart, 
  onPlaceOrder, 
  isGuest, 
  customerName 
}: OrderSummaryProps) {
  const [inputName, setInputName] = useState(customerName || '');
  const [tableNumber, setTableNumber] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateQuantity = (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(itemId);
      return;
    }
    
    const updatedCart = cart.map(item => 
      item.id === itemId 
        ? { ...item, quantity: newQuantity, price: (item.price / item.quantity) * newQuantity }
        : item
    );
    onUpdateCart(updatedCart);
  };

  const removeItem = (itemId: string) => {
    const updatedCart = cart.filter(item => item.id !== itemId);
    onUpdateCart(updatedCart);
  };

  const getTotalPrice = () => {
    return cart.reduce((sum, item) => sum + item.price, 0);
  };

  const getTotalItems = () => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  };

  const getTax = () => {
    return Math.round(getTotalPrice() * 0.15 * 100) / 100; // 15% VAT
  };

  const getFinalTotal = () => {
    return getTotalPrice() + getTax();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputName.trim()) return;
    
    setIsSubmitting(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call
      onPlaceOrder(inputName.trim(), tableNumber.trim() || undefined);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto spacing-mobile">
        <div className="text-center py-12 animate-fade-in-up">
          <ShoppingCart className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl text-foreground mb-2">Your cart is empty</h3>
          <p className="text-muted-foreground">Add some drinks to get started!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto spacing-mobile">
      <Card className="cafe-card animate-fade-in-up">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <ShoppingCart className="w-5 h-5 text-primary" />
            Order Summary ({getTotalItems()} items)
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Cart Items */}
          <div className="space-y-4">
            {cart.map((item, index) => (
              <div 
                key={item.id} 
                className="flex items-start gap-4 p-4 bg-secondary rounded-lg border border-border animate-slide-in-right"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex-1">
                  <h4 className="text-foreground">{item.drinkName}</h4>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {item.size}
                      </Badge>
                      <span>Size</span>
                    </div>
                    {item.addOns.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        <span className="text-xs">Add-ons:</span>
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
                
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="w-8 h-8 p-0 touch-target"
                  >
                    <Minus className="w-3 h-3" />
                  </Button>
                  <span className="text-foreground w-8 text-center">{item.quantity}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="w-8 h-8 p-0 touch-target"
                  >
                    <Plus className="w-3 h-3" />
                  </Button>
                </div>
                
                <div className="text-right">
                  <div className="text-foreground">{item.price} SAR</div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeItem(item.id)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10 p-1 touch-target"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <Separator />

          {/* Pricing Breakdown */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Subtotal:</span>
              <span className="text-foreground">{getTotalPrice()} SAR</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">VAT (15%):</span>
              <span className="text-foreground">{getTax()} SAR</span>
            </div>
            <Separator />
            <div className="flex justify-between items-center text-lg">
              <span className="text-foreground">Total:</span>
              <Badge className="text-lg px-3 py-1 bg-primary text-primary-foreground">
                {getFinalTotal()} SAR
              </Badge>
            </div>
          </div>

          <Separator />

          {/* Customer Details Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-foreground mb-2 flex items-center gap-2">
                {isGuest ? 'Your Name *' : 'Confirm Name *'}
              </label>
              <Input
                type="text"
                value={inputName}
                onChange={(e) => setInputName(e.target.value)}
                placeholder="Enter your name"
                required
                className="bg-input-background border-border focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <label className="block text-sm text-foreground mb-2 flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Table Number (Optional)
              </label>
              <Input
                type="text"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder="e.g., Table 5 or Counter"
                className="bg-input-background border-border focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Leave blank if ordering for pickup
              </p>
            </div>

            <Button 
              type="submit"
              disabled={!inputName.trim() || isSubmitting}
              className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground text-lg touch-target shadow-cafe hover:shadow-cafe-lg transition-all"
            >
              {isSubmitting ? 'Placing Order...' : 'Place Order'}
            </Button>
          </form>

          <div className="text-center text-sm text-muted-foreground bg-secondary p-3 rounded-lg border border-border flex items-center justify-center gap-2">
            <CreditCard className="w-4 h-4" />
            Please pay at the cashier counter after placing your order
          </div>

          {/* Order Preparation Time */}
          <div className="bg-info/10 border border-info/20 text-info rounded-lg p-3 text-sm text-center">
            ⏱️ Estimated preparation time: 5-10 minutes
          </div>
        </CardContent>
      </Card>
    </div>
  );
}