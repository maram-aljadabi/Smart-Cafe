import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, CheckCircle, XCircle, Eye, Filter, Calendar } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { OrderWithDetails } from '../../types/database';
import { useAuth } from '../../contexts/AuthContext';
import { apiService } from '../../services/api';
import { LoadingSpinner } from '../ui/LoadingSpinner';

export const OrderHistory: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderWithDetails[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setIsLoading(true);
      const ordersData = await apiService.getOrders(user?.id);
      setOrders(ordersData);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (statusName: string) => {
    switch (statusName) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'preparing':
        return 'bg-blue-100 text-blue-800';
      case 'ready':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (statusName: string) => {
    switch (statusName) {
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const filteredOrders = filterStatus === 'all' 
    ? orders 
    : orders.filter(order => order.status_name === filterStatus);

  if (isLoading) {
    return <LoadingSpinner text="Loading order history..." />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl mb-2" style={{ color: '#8B4513' }}>
            Order History
          </h2>
          <p className="text-gray-600">History of all your previous orders</p>
        </div>

        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Orders</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="preparing">Preparing</SelectItem>
            <SelectItem value="ready">Ready</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <Card className="p-8 text-center">
          <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg mb-2" style={{ color: '#8B4513' }}>
            No Orders
          </h3>
          <p className="text-gray-500">
            {filterStatus === 'all' 
              ? 'You have not placed any orders yet'
              : `No orders with status "${filterStatus}"`
            }
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order, index) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg mb-1" style={{ color: '#8B4513' }}>
                        Order #{order.id}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {new Date(order.order_date).toLocaleDateString('ar-SA')} - {new Date(order.order_date).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    
                    <Badge className={`${getStatusColor(order.status_name)} flex items-center gap-1`}>
                      {getStatusIcon(order.status_name)}
                      {order.status_name}
                    </Badge>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span>Order Type:</span>
                      <span>
                        {order.order_type === 'dine-in' ? 'Dine-in' :
                         order.order_type === 'take-away' ? 'Take-away' : 'Delivery'}
                      </span>
                    </div>
                    
                    {order.table_number && (
                      <div className="flex justify-between text-sm">
                        <span>Table Number:</span>
                        <span>{order.table_number}</span>
                      </div>
                    )}
                    
                    <div className="flex justify-between text-sm">
                      <span>Number of Items:</span>
                      <span>{order.order_details.length}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-right">
                      <p className="text-lg" style={{ color: '#D2691E' }}>
                        SAR {order.total_amount.toFixed(2)}
                      </p>
                      <p className="text-sm text-gray-600">Total Amount</p>
                    </div>

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 ml-2" />
                          View Details
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Order Details #{order.id}</DialogTitle>
                          <DialogDescription>
                            View complete order details
                          </DialogDescription>
                        </DialogHeader>
                        <OrderDetailsView order={order} />
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

const OrderDetailsView: React.FC<{ order: OrderWithDetails }> = ({ order }) => (
  <div className="space-y-6">
    {/* Order Info */}
    <div className="grid grid-cols-2 gap-4">
      <div>
        <p className="text-sm text-gray-600">Order Number</p>
        <p className="font-medium">#{order.id}</p>
      </div>
      <div>
        <p className="text-sm text-gray-600">Date & Time</p>
        <p className="font-medium">{new Date(order.order_date).toLocaleString('ar-SA')}</p>
      </div>
      <div>
        <p className="text-sm text-gray-600">Order Type</p>
        <p className="font-medium">
          {order.order_type === 'dine-in' ? 'Dine-in' :
           order.order_type === 'take-away' ? 'Take-away' : 'Delivery'}
        </p>
      </div>
      <div>
        <p className="text-sm text-gray-600">Status</p>
        <Badge className="mt-1">{order.status_name}</Badge>
      </div>
    </div>

    {/* Order Items */}
    <div>
      <h4 className="text-lg mb-3" style={{ color: '#8B4513' }}>Order Items</h4>
      <div className="space-y-3">
        {order.order_details.map((item) => (
          <div key={item.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <img 
                src={item.product_image_url} 
                alt={item.product_name}
                className="w-12 h-12 object-cover rounded"
              />
              <div>
                <p className="font-medium">{item.product_name}</p>
                <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                <p className="text-sm text-gray-600">Price: SAR {item.price_at_time}</p>
              </div>
            </div>
            <p className="font-medium" style={{ color: '#D2691E' }}>
              SAR {(item.price_at_time * item.quantity).toFixed(2)}
            </p>
          </div>
        ))}
      </div>
    </div>

    {/* Notes */}
    {order.notes && (
      <div>
        <h4 className="text-lg mb-2" style={{ color: '#8B4513' }}>Notes</h4>
        <p className="p-3 bg-gray-50 rounded-lg">{order.notes}</p>
      </div>
    )}

    {/* Total */}
    <div className="pt-4 border-t">
      <div className="flex justify-between text-xl">
        <span style={{ color: '#8B4513' }}>Total Amount:</span>
        <span style={{ color: '#D2691E' }}>SAR {order.total_amount.toFixed(2)}</span>
      </div>
    </div>
  </div>
);