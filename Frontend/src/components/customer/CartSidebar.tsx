import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, ShoppingBag, CreditCard, MapPin, Home } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Separator } from '../ui/separator';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { Product } from '../../types/database';
import { useAuth } from '../../contexts/AuthContext';
import { apiService } from '../../services/api';
import { toast } from 'sonner@2.0.3';

interface CartItem {
  product: Product;
  quantity: number;
}

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (productId: number, quantity: number) => void;
  total: number;
}

export const CartSidebar: React.FC<CartSidebarProps> = ({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  total
}) => {
  const { user } = useAuth();
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmation'>('cart');
  const [orderType, setOrderType] = useState<'dine-in' | 'take-away' | 'delivery'>('dine-in');
  const [tableNumber, setTableNumber] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setStep('checkout');
  };

  const handlePlaceOrder = async () => {
    if (!paymentMethod) {
      toast.error('Please select a payment method');
      return;
    }

    if (orderType === 'dine-in' && !tableNumber) {
      toast.error('Please enter table number');
      return;
    }

    if (orderType === 'delivery' && !deliveryAddress.trim()) {
      toast.error('Please enter delivery address');
      return;
    }

    try {
      setIsSubmitting(true);

      const orderData = {
        order_type: orderType,
        notes: notes.trim(),
        table_number: orderType === 'dine-in' ? parseInt(tableNumber) : undefined,
        delivery_address: orderType === 'delivery' ? deliveryAddress.trim() : undefined,
        order_details: cart.map(item => ({
          product: item.product.id,
          quantity: item.quantity,
          price_at_time: item.product.price
        }))
      };

      const order = await apiService.createOrder(orderData);
      console.log('Created order:', order); // Debug log
      
      // Validate order was created successfully
      if (!order || !order.id) {
        throw new Error('Failed to create order - no order ID returned');
      }
      
      // Create payment record
      await apiService.createPayment({
        transaction_number: 'TXN' + Date.now(),
        amount: total,
        payment_status: 'pending',
        payment_method: parseInt(paymentMethod),
        order: order.id
      });

      setStep('confirmation');
      toast.success('Your order has been placed successfully!');
      
      // Clear cart after successful order
      cart.forEach(item => onUpdateQuantity(item.product.id, 0));
      
    } catch (error) {
      console.error('Order submission failed:', error);
      toast.error('Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const CartStep = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl" style={{ color: '#8B4513' }}>Shopping Cart</h2>
        <Badge variant="secondary">{cart.length} items</Badge>
      </div>

      {cart.length === 0 ? (
        <div className="text-center py-8">
          <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-500">Your cart is empty</p>
        </div>
      ) : (
        <>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {cart.map((item) => (
              <Card key={item.product.id}>
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    <ImageWithFallback
                      src={item.product.image_url}
                      alt={item.product.name}
                      className="w-12 h-12 object-cover rounded"
                    />
                    
                    <div className="flex-1">
                      <h4 className="text-sm mb-1">{item.product.name}</h4>
                      <p className="text-sm text-gray-600">
                        SAR {Number(item.product.price).toFixed(2)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      
                      <span className="text-sm w-6 text-center">{item.quantity}</span>
                      
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Separator />
          
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>SAR {total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax (15%):</span>
              <span>SAR {(total * 0.15).toFixed(2)}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-lg" style={{ color: '#8B4513' }}>
              <span>Total:</span>
              <span>SAR {(total * 1.15).toFixed(2)}</span>
            </div>
          </div>

          <Button 
            className="w-full" 
            onClick={handleCheckout}
            style={{ backgroundColor: '#8B4513' }}
          >
            Proceed to Checkout
          </Button>
        </>
      )}
    </div>
  );

  const CheckoutStep = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl" style={{ color: '#8B4513' }}>Checkout</h2>
        <Button variant="ghost" onClick={() => setStep('cart')}>
          Back to Cart
        </Button>
      </div>

      {/* Order Type */}
      <div className="space-y-3">
        <Label className="text-base">Order Type</Label>
        <RadioGroup value={orderType} onValueChange={(value) => setOrderType(value as any)}>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="dine-in" id="dine-in" />
            <Label htmlFor="dine-in" className="flex items-center gap-2">
              <Home className="w-4 h-4" />
              Dine In
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="take-away" id="take-away" />
            <Label htmlFor="take-away" className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              Take Away
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="delivery" id="delivery" />
            <Label htmlFor="delivery" className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Delivery
            </Label>
          </div>
        </RadioGroup>
      </div>

      {/* Table Number for Dine-in */}
      {orderType === 'dine-in' && (
        <div className="space-y-2">
          <Label htmlFor="table-number">Table Number</Label>
          <Input
            id="table-number"
            type="number"
            placeholder="Enter table number"
            value={tableNumber}
            onChange={(e) => setTableNumber(e.target.value)}
          />
        </div>
      )}

      {/* Delivery Address */}
      {orderType === 'delivery' && (
        <div className="space-y-2">
          <Label htmlFor="delivery-address">Delivery Address</Label>
          <Textarea
            id="delivery-address"
            placeholder="Enter detailed delivery address"
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
            rows={3}
          />
        </div>
      )}

      {/* Notes */}
      <div className="space-y-2">
        <Label htmlFor="notes">Additional Notes (Optional)</Label>
        <Textarea
          id="notes"
          placeholder="Any special instructions for your order..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
        />
      </div>

      {/* Payment Method */}
      <div className="space-y-3">
        <Label className="text-base">Payment Method</Label>
        <Select value={paymentMethod} onValueChange={setPaymentMethod}>
          <SelectTrigger>
            <SelectValue placeholder="Select payment method" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">Cash</SelectItem>
            <SelectItem value="2">Credit Card</SelectItem>
            <SelectItem value="3">Bank Transfer</SelectItem>
            <SelectItem value="4">Digital Wallet</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Order Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Order Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {cart.map((item) => (
            <div key={item.product.id} className="flex justify-between text-sm">
              <span>{item.product.name} × {item.quantity}</span>
              <span>SAR {(Number(item.product.price) * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <Separator />
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>SAR {total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax (15%):</span>
            <span>SAR {(total * 0.15).toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-medium">
            <span>Total:</span>
            <span>SAR {(total * 1.15).toFixed(2)}</span>
          </div>
        </CardContent>
      </Card>

      <Button 
        className="w-full" 
        onClick={handlePlaceOrder}
        disabled={isSubmitting}
        style={{ backgroundColor: '#8B4513' }}
      >
        {isSubmitting ? 'Placing Order...' : 'Confirm Order'}
      </Button>
    </div>
  );

  const ConfirmationStep = () => (
    <div className="text-center space-y-6">
      <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center" style={{ backgroundColor: '#8B4513' }}>
        <CreditCard className="w-8 h-8 text-white" />
      </div>
      
      <div>
        <h2 className="text-2xl mb-2" style={{ color: '#8B4513' }}>
          Order Placed Successfully!
        </h2>
        <p className="text-gray-600">
          Your order is being prepared and you'll be notified when it's ready
        </p>
      </div>

      <Card>
        <CardContent className="p-4 text-left">
          <p className="text-sm text-gray-600 mb-2">Order Number: #ORD{Date.now()}</p>
          <p className="text-sm text-gray-600 mb-2">
            Order Type: {
              orderType === 'dine-in' ? 'Dine In' :
              orderType === 'take-away' ? 'Take Away' : 'Delivery'
            }
          </p>
          <p className="text-sm text-gray-600 mb-2">
            Total: SAR {(total * 1.15).toFixed(2)}
          </p>
          <p className="text-sm text-gray-600">
            Estimated preparation time: 15-20 minutes
          </p>
        </CardContent>
      </Card>

      <Button 
        className="w-full" 
        onClick={() => {
          onClose();
          setStep('cart');
        }}
        style={{ backgroundColor: '#8B4513' }}
      >
        Back to Menu
      </Button>
    </div>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50"
            onClick={onClose}
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed top-0 right-0 h-full w-full max-w-md z-50 shadow-lg overflow-hidden"
            style={{ backgroundColor: '#fefcf8' }}
          >
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: '#D2691E' }}>
                <h1 className="text-lg" style={{ color: '#8B4513' }}>
                  {step === 'cart' && 'Shopping Cart'}
                  {step === 'checkout' && 'Checkout'}
                  {step === 'confirmation' && 'Order Confirmation'}
                </h1>
                
                <Button variant="ghost" size="icon" onClick={onClose}>
                  <X className="h-5 w-5" />
                </Button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-4">
                {step === 'cart' && <CartStep />}
                {step === 'checkout' && <CheckoutStep />}
                {step === 'confirmation' && <ConfirmationStep />}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};