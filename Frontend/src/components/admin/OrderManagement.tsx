import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Eye, Filter, Download, RefreshCw, ChevronDown, FileText, FileSpreadsheet } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { OrderWithDetails, OrderStatus } from '../../types/database';
import { apiService } from '../../services/api';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { toast } from 'sonner';

export const OrderManagement: React.FC = () => {
  const [orders, setOrders] = useState<OrderWithDetails[]>([]);
  const [orderStatuses, setOrderStatuses] = useState<OrderStatus[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<OrderWithDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [ordersData, statusesData] = await Promise.all([
        apiService.getOrders(),
        apiService.getOrderStatuses()
      ]);
      
      setOrders(ordersData);
      setOrderStatuses(statusesData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async (format: 'excel' | 'pdf') => {
    try {
      const blob = await apiService.exportOrders(format);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `orders-${new Date().toISOString().split('T')[0]}.${format === 'excel' ? 'xlsx' : 'pdf'}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success(`Orders exported as ${format === 'excel' ? 'Excel' : 'PDF'} successfully`);
    } catch (error) {
      console.error('Failed to export orders:', error);
      toast.error('Failed to export orders');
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

  const filteredOrders = filterStatus === 'all' 
    ? orders 
    : orders.filter(order => order.status.toString() === filterStatus);

  if (isLoading) {
    return <LoadingSpinner text="Loading orders..." />;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl mb-2" style={{ color: '#8B4513' }}>
            Order Management
          </h2>
          <p className="text-gray-600">Monitor and manage all café orders</p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadData}>
            <RefreshCw className="w-4 h-4 ml-2" />
            Refresh
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Download className="w-4 h-4 ml-2" />
                Export
                <ChevronDown className="w-4 h-4 mr-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={() => handleExport('excel')}>
                <FileSpreadsheet className="w-4 h-4 ml-2" />
                Export as Excel (.xlsx)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('pdf')}>
                <FileText className="w-4 h-4 ml-2" />
                Export as PDF (.pdf)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl" style={{ color: '#8B4513' }}>{orders.length}</p>
            <p className="text-sm text-gray-600">Total Orders</p>
          </CardContent>
        </Card>
        {orderStatuses.map(status => (
          <Card key={status.id}>
            <CardContent className="p-4 text-center">
              <p className="text-2xl" style={{ color: '#D2691E' }}>
                {orders.filter(o => o.status === status.id).length}
              </p>
              <p className="text-sm text-gray-600">{status.status_name}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Orders</SelectItem>
                {orderStatuses.map(status => (
                  <SelectItem key={status.id} value={status.id.toString()}>
                    {status.status_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>Orders List ({filteredOrders.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order Number</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Order Type</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>#{order.id}</TableCell>
                    <TableCell>{order.user_name}</TableCell>
                    <TableCell>
                      {order.order_type === 'dine-in' ? 'Dine-in' :
                       order.order_type === 'take-away' ? 'Take-away' : 'Delivery'}
                    </TableCell>
                    <TableCell>
                      {new Date(order.order_date).toLocaleDateString('ar-SA')}
                    </TableCell>
                    <TableCell>
                      <span style={{ color: '#D2691E' }}>
                        SAR {order.total_amount.toFixed(2)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(order.status_name)}>
                        {order.status_name}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => setSelectedOrder(order)}
                          >
                            <Eye className="w-4 h-4" />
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
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

const OrderDetailsView: React.FC<{ order: OrderWithDetails }> = ({ order }) => (
  <div className="space-y-4">
    <div className="grid grid-cols-2 gap-4">
      <div>
        <p className="text-sm text-gray-600">Customer</p>
        <p className="font-medium">{order.user_name}</p>
      </div>
      <div>
        <p className="text-sm text-gray-600">Order Type</p>
        <p className="font-medium">
          {order.order_type === 'dine-in' ? 'Dine-in' :
           order.order_type === 'take-away' ? 'Take-away' : 'Delivery'}
        </p>
      </div>
      <div>
        <p className="text-sm text-gray-600">Date & Time</p>
        <p className="font-medium">{new Date(order.order_date).toLocaleString('ar-SA')}</p>
      </div>
      <div>
        <p className="text-sm text-gray-600">Status</p>
        <Badge className="mt-1">{order.status_name}</Badge>
      </div>
    </div>

    <div>
      <p className="text-sm text-gray-600 mb-2">Order Details</p>
      <div className="space-y-2">
        {order.order_details.map((item) => (
          <div key={item.id} className="flex justify-between p-2 bg-gray-50 rounded">
            <div>
              <p className="font-medium">{item.product_name}</p>
              <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
            </div>
            <p className="font-medium">SAR {(item.price_at_time * item.quantity).toFixed(2)}</p>
          </div>
        ))}
      </div>
    </div>

    <div className="pt-4 border-t">
      <div className="flex justify-between text-lg font-medium">
        <span>Total Amount:</span>
        <span style={{ color: '#D2691E' }}>SAR {order.total_amount.toFixed(2)}</span>
      </div>
    </div>

    {order.notes && (
      <div>
        <p className="text-sm text-gray-600">Notes</p>
        <p className="mt-1 p-2 bg-gray-50 rounded">{order.notes}</p>
      </div>
    )}
  </div>
);