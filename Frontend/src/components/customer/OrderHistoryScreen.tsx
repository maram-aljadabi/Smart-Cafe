import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, CheckCircle, XCircle, Package } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { useAuth } from '../../contexts/AuthContext';
import { apiService } from '../../services/api';
import { OrderWithDetails } from '../../types/database';
import { LoadingSpinner } from '../ui/LoadingSpinner';

interface OrderHistoryScreenProps {
  onBack: () => void;
}

export const OrderHistoryScreen: React.FC<OrderHistoryScreenProps> = ({ onBack }) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setIsLoading(true);
      const ordersData = await apiService.getOrders(user?.id);
      
      // Ensure data is an array before setting state
      setOrders(Array.isArray(ordersData) ? ordersData : []);
    } catch (error) {
      console.error('Failed to load orders:', error);
      // Set empty array as fallback
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'preparing':
        return <Package className="h-4 w-4 text-blue-500" />;
      case 'ready':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-gray-500" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'preparing':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'ready':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'completed':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading order history..." />;
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#fefcf8' }}>
      {/* Header */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="fixed top-0 left-0 right-0 z-50 border-b"
        style={{ backgroundColor: '#fefcf8', borderColor: '#D2691E' }}
      >
        <div className="container mx-auto px-4 h-16 flex items-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="mr-2"
            style={{ color: '#8B4513' }}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <h1 className="text-xl" style={{ color: '#8B4513' }}>
            Order History
          </h1>
        </div>
      </motion.header>

      {/* Content */}
      <main className="pt-20 pb-6">
        <div className="container mx-auto px-4">
          {orders.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12"
            >
              <Package className="h-16 w-16 mx-auto mb-4 text-gray-400" />
              <h2 className="text-xl mb-2" style={{ color: '#8B4513' }}>
                No Orders Yet
              </h2>
              <p className="text-gray-600 mb-6">
                Start by placing your first order from our menu
              </p>
              <Button
                onClick={onBack}
                style={{ backgroundColor: '#8B4513' }}
              >
                Browse Menu
              </Button>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {(orders || []).map((order, index) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="overflow-hidden" style={{ borderColor: '#D2691E' }}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-lg" style={{ color: '#8B4513' }}>
                            Order #{order.id}
                          </CardTitle>
                          {getStatusIcon(order.status_name)}
                        </div>
                        <Badge className={`${getStatusColor(order.status_name)} border`}>
                          {order.status_name}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between text-sm text-gray-600">
                        <span>{new Date(order.order_date).toLocaleDateString()}</span>
                        <span className="capitalize">{order.order_type.replace('-', ' ')}</span>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="pt-0">
                      <div className="space-y-3">
                        {/* Order Items */}
                        {order.order_details.map((item) => (
                          <div key={item.id} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-lg overflow-hidden">
                                <img
                                  src={item.product_image_url}
                                  alt={item.product_name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div>
                                <p style={{ color: '#8B4513' }}>{item.product_name}</p>
                                <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                              </div>
                            </div>
                            <p className="text-sm" style={{ color: '#D2691E' }}>
                              SAR {(item.price_at_time * item.quantity).toFixed(2)}
                            </p>
                          </div>
                        ))}
                        
                        {/* Order Notes */}
                        {order.notes && (
                          <>
                            <Separator />
                            <div>
                              <p className="text-sm text-gray-600 mb-1">Notes:</p>
                              <p className="text-sm" style={{ color: '#8B4513' }}>{order.notes}</p>
                            </div>
                          </>
                        )}
                        
                        {/* Total */}
                        <Separator />
                        <div className="flex items-center justify-between">
                          <span style={{ color: '#8B4513' }}>Total</span>
                          <span className="text-lg" style={{ color: '#D2691E' }}>
                            SAR {order.total_amount.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};