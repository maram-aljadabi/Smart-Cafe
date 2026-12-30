import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, CheckCircle, XCircle, Filter, RefreshCw, Eye } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Separator } from '../ui/separator';
import { CashierHeader } from './CashierHeader';
import { OrderWithDetails, OrderStatus } from '../../types/database';
import { useAuth } from '../../contexts/AuthContext';
import { apiService } from '../../services/api';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { toast } from 'sonner';

export const CashierDashboard: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderWithDetails[]>([]);
  const [orderStatuses, setOrderStatuses] = useState<OrderStatus[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<OrderWithDetails | null>(null);

  useEffect(() => {
    loadData();
    
    // Refresh orders every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [ordersData, statusesData] = await Promise.all([
        apiService.getActiveOrders(),
        apiService.getOrderStatuses()
      ]);
      
      // Ensure data is an array before setting state
      setOrders(Array.isArray(ordersData) ? ordersData : []);
      setOrderStatuses(Array.isArray(statusesData) ? statusesData : []);
    } catch (error) {
      console.error('Failed to load data:', error);
      toast.error('Failed to load data');
      // Set empty arrays as fallback
      setOrders([]);
      setOrderStatuses([]);
    } finally {
      setIsLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: number, statusId: number) => {
    try {
      await apiService.updateOrder(orderId, { status: statusId });
      await loadData(); // Refresh data
      toast.success('Order status updated successfully');
    } catch (error) {
      console.error('Failed to update order status:', error);
      toast.error('Failed to update order status');
    }
  };

  const getStatusColor = (statusName: string) => {
    switch (statusName) {
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Preparing':
        return 'bg-blue-100 text-blue-800';
      case 'Ready':
        return 'bg-green-100 text-green-800';
      case 'Completed':
        return 'bg-gray-100 text-gray-800';
      case 'Cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getOrderTypeIcon = (orderType: string) => {
    switch (orderType) {
      case 'dine-in':
        return '🏠';
      case 'take-away':
        return '🥡';
      case 'delivery':
        return '🚚';
      default:
        return '📋';
    }
  };

  const filteredOrders = filterStatus === 'all' 
    ? (orders || [])
    : (orders || []).filter(order => 
        order.status.toString() === filterStatus || 
        order.status_name === filterStatus
      );

  if (isLoading) {
    return <LoadingSpinner text="Loading orders..." />;
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#fefcf8' }}>
      <CashierHeader user={user!} />

      <main className="pt-16 pb-6">
        <div className="container mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl mb-2" style={{ color: '#8B4513' }}>
                  Cashier Dashboard
                </h1>
                <p className="text-gray-600">Manage active orders</p>
              </div>
              
              <Button
                onClick={loadData}
                variant="outline"
                className="flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </Button>
            </div>

            {/* Stats Cards */}
            <div className="flex gap-2 mb-6">
              <Card className="flex-1">
                <CardContent className="p-2">
                  <div className="flex flex-col items-center text-center">
                    <Clock className="w-4 h-4 text-yellow-500 mb-1" />
                    <p className="text-lg font-bold" style={{ color: '#8B4513' }}>
                      {orders.length}
                    </p>
                    <p className="text-xs text-gray-600">Active</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="flex-1">
                <CardContent className="p-2">
                  <div className="flex flex-col items-center text-center">
                    <Clock className="w-4 h-4 text-orange-500 mb-1" />
                    <p className="text-lg font-bold" style={{ color: '#8B4513' }}>
                      {(orders || []).filter(o => o.status_name === 'pending' || o.status === 1).length}
                    </p>
                    <p className="text-xs text-gray-600">Pending</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="flex-1">
                <CardContent className="p-2">
                  <div className="flex flex-col items-center text-center">
                    <CheckCircle className="w-4 h-4 text-blue-500 mb-1" />
                    <p className="text-lg font-bold" style={{ color: '#8B4513' }}>
                      {(orders || []).filter(o => o.status_name === 'confirmed' || o.status === 2).length}
                    </p>
                    <p className="text-xs text-gray-600">Confirmed</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="flex-1">
                <CardContent className="p-2">
                  <div className="flex flex-col items-center text-center">
                    <RefreshCw className="w-4 h-4 text-blue-500 mb-1" />
                    <p className="text-lg font-bold" style={{ color: '#8B4513' }}>
                      {(orders || []).filter(o => o.status_name === 'preparing' || o.status === 3).length}
                    </p>
                    <p className="text-xs text-gray-600">Preparing</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="flex-1">
                <CardContent className="p-2">
                  <div className="flex flex-col items-center text-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mb-1" />
                    <p className="text-lg font-bold" style={{ color: '#8B4513' }}>
                      {(orders || []).filter(o => o.status_name === 'ready' || o.status === 4).length}
                    </p>
                    <p className="text-xs text-gray-600">Ready</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="flex-1">
                <CardContent className="p-2">
                  <div className="flex flex-col items-center text-center">
                    <CheckCircle className="w-4 h-4 text-green-600 mb-1" />
                    <p className="text-lg font-bold" style={{ color: '#8B4513' }}>
                      {(orders || []).filter(o => o.status_name === 'delivered' || o.status === 5).length}
                    </p>
                    <p className="text-xs text-gray-600">Delivered</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Filters */}
            <div className="flex gap-4 mb-6">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Orders</SelectItem>
                  {(orderStatuses || []).map(status => (
                    <SelectItem key={status.id} value={status.id.toString()}>
                      {status.status_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </motion.div>

          {/* Orders Grid */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {filteredOrders.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-gray-500">No orders to display</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(filteredOrders || []).map((order, index) => (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <OrderCard
                      order={order}
                      orderStatuses={orderStatuses}
                      onStatusUpdate={updateOrderStatus}
                      onViewDetails={() => setSelectedOrder(order)}
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </main>

      {/* Order Details Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl" aria-describedby="order-details-description">
          <DialogHeader>
            <DialogTitle>Order Details #{selectedOrder?.id}</DialogTitle>
            <DialogDescription id="order-details-description">
              View and process order details
            </DialogDescription>
          </DialogHeader>
          
          {selectedOrder && (
            <OrderDetailsContent 
              order={selectedOrder}
              orderStatuses={orderStatuses}
              onStatusUpdate={(statusId) => {
                updateOrderStatus(selectedOrder.id, statusId);
                setSelectedOrder(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

const OrderCard: React.FC<{
  order: OrderWithDetails;
  orderStatuses: OrderStatus[];
  onStatusUpdate: (orderId: number, statusId: number) => void;
  onViewDetails: () => void;
}> = ({ order, orderStatuses, onStatusUpdate, onViewDetails }) => {
  const getStatusColor = (statusName: string) => {
    switch (statusName) {
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Preparing':
        return 'bg-blue-100 text-blue-800';
      case 'Ready':
        return 'bg-green-100 text-green-800';
      case 'Completed':
        return 'bg-gray-100 text-gray-800';
      case 'Cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getOrderTypeIcon = (orderType: string) => {
    switch (orderType) {
      case 'dine-in':
        return '🏠';
      case 'take-away':
        return '🥡';
      case 'delivery':
        return '🚚';
      default:
        return '📋';
    }
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">
            {getOrderTypeIcon(order.order_type)} Order #{order.id}
          </CardTitle>
          <Badge className={getStatusColor(order.status_name)}>
            {order.status_name}
          </Badge>
        </div>
        
        <div className="text-sm text-gray-600">
          <p>Customer: {order.user_name}</p>
          <p>Time: {new Date(order.order_date).toLocaleTimeString()}</p>
          {order.table_number && <p>Table: {order.table_number}</p>}
          {order.delivery_address && (
            <p className="line-clamp-1">Address: {order.delivery_address}</p>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Order Items */}
        <div className="space-y-2">
          <p className="text-sm font-medium">Products:</p>
          {order.order_details.slice(0, 3).map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span>{item.product_name} × {item.quantity}</span>
              <span>SAR {(item.price_at_time * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          {order.order_details.length > 3 && (
            <p className="text-sm text-gray-500">
              +{order.order_details.length - 3} more items
            </p>
          )}
        </div>

        <Separator />

        <div className="flex justify-between">
          <span className="font-medium">Total:</span>
          <span className="font-medium" style={{ color: '#D2691E' }}>
            SAR {order.total_amount.toFixed(2)}
          </span>
        </div>

        {order.notes && (
          <div className="text-sm">
            <p className="font-medium mb-1">Notes:</p>
            <p className="text-gray-600 line-clamp-2">{order.notes}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2">
          <Button
            variant="outline"
            className="w-full"
            onClick={onViewDetails}
          >
            <Eye className="w-4 h-4 mr-2" />
            View Details
          </Button>

          <div className="flex gap-2">
            {order.status_name === 'Pending' && (
              <Button
                className="flex-1"
                onClick={() => {
                  const prepareStatus = orderStatuses.find(s => s.status_name === 'Preparing');
                  if (prepareStatus) onStatusUpdate(order.id, prepareStatus.id);
                }}
                style={{ backgroundColor: '#8B4513' }}
              >
                Start Preparing
              </Button>
            )}

            {order.status_name === 'Preparing' && (
              <Button
                className="flex-1"
                onClick={() => {
                  const readyStatus = orderStatuses.find(s => s.status_name === 'Ready');
                  if (readyStatus) onStatusUpdate(order.id, readyStatus.id);
                }}
                style={{ backgroundColor: '#D2691E' }}
              >
                Mark Ready
              </Button>
            )}

            {order.status_name === 'Ready' && (
              <Button
                className="flex-1"
                onClick={() => {
                  const completeStatus = orderStatuses.find(s => s.status_name === 'Completed');
                  if (completeStatus) onStatusUpdate(order.id, completeStatus.id);
                }}
                style={{ backgroundColor: '#22c55e' }}
              >
                Complete
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const OrderDetailsContent: React.FC<{
  order: OrderWithDetails;
  orderStatuses: OrderStatus[];
  onStatusUpdate: (statusId: number) => void;
}> = ({ order, orderStatuses, onStatusUpdate }) => {
  const [selectedStatus, setSelectedStatus] = useState(order.status.toString());

  return (
    <div className="space-y-6">
      {/* Order Info */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Order Number</Label>
          <p className="text-lg font-medium">#{order.id}</p>
        </div>
        <div>
          <Label>Customer</Label>
          <p>{order.user_name}</p>
        </div>
        <div>
          <Label>Order Type</Label>
          <p>
            {order.order_type === 'dine-in' ? 'Dine In' :
             order.order_type === 'take-away' ? 'Take Away' : 'Delivery'}
          </p>
        </div>
        <div>
          <Label>Time</Label>
          <p>{new Date(order.order_date).toLocaleString()}</p>
        </div>
        {order.table_number && (
          <div>
            <Label>Table Number</Label>
            <p>{order.table_number}</p>
          </div>
        )}
        {order.delivery_address && (
          <div className="col-span-2">
            <Label>Delivery Address</Label>
            <p>{order.delivery_address}</p>
          </div>
        )}
      </div>

      {/* Order Items */}
      <div>
        <Label className="text-base mb-3 block">Order Details</Label>
        <div className="space-y-3">
          {order.order_details.map((item) => (
            <div key={item.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium">{item.product_name}</p>
                <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                <p className="text-sm text-gray-600">Price: SAR {item.price_at_time}</p>
              </div>
              <p className="font-medium" style={{ color: '#D2691E' }}>
                SAR {(item.price_at_time * item.quantity).toFixed(2)}
              </p>
            </div>
          ))}
        </div>
        
        <div className="mt-4 p-3 bg-gray-100 rounded-lg">
          <div className="flex justify-between font-medium text-lg">
            <span>Total Amount:</span>
            <span style={{ color: '#D2691E' }}>
              SAR {order.total_amount.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Notes */}
      {order.notes && (
        <div>
          <Label>Notes</Label>
          <p className="mt-1 p-3 bg-gray-50 rounded-lg">{order.notes}</p>
        </div>
      )}

      {/* Status Update */}
      <div className="space-y-3">
        <Label>Update Order Status</Label>
        <Select value={selectedStatus} onValueChange={setSelectedStatus}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {orderStatuses.map(status => (
              <SelectItem key={status.id} value={status.id.toString()}>
                {status.status_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Button
          className="w-full"
          onClick={() => onStatusUpdate(parseInt(selectedStatus))}
          disabled={selectedStatus === order.status.toString()}
          style={{ backgroundColor: '#8B4513' }}
        >
          Update Status
        </Button>
      </div>
    </div>
  );
};