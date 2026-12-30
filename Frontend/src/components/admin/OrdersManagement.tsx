import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Download,
  Calendar,
  DollarSign,
  ShoppingCart,
  Clock,
  Users,
  MapPin
} from 'lucide-react';
import { Order } from '../../App';

interface OrdersManagementProps {
  orders: Order[];
  onUpdateOrder: (orderId: string, updates: Partial<Order>) => void;
}

export function OrdersManagement({ orders, onUpdateOrder }: OrdersManagementProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'preparing' | 'ready' | 'delivered'>('all');
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const matchesPayment = paymentFilter === 'all' || order.paymentStatus === paymentFilter;
    
    let matchesDate = true;
    if (dateFilter !== 'all') {
      const orderDate = new Date(order.timestamp);
      const now = new Date();
      
      switch (dateFilter) {
        case 'today':
          matchesDate = orderDate.toDateString() === now.toDateString();
          break;
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          matchesDate = orderDate >= weekAgo;
          break;
        case 'month':
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          matchesDate = orderDate >= monthAgo;
          break;
      }
    }
    
    return matchesSearch && matchesStatus && matchesPayment && matchesDate;
  });

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status: Order['status']) => {
    return (
      <Badge className={`status-${status}`}>
        {status}
      </Badge>
    );
  };

  const getPaymentBadge = (paymentStatus: Order['paymentStatus']) => {
    return (
      <Badge className={`payment-${paymentStatus}`}>
        {paymentStatus}
      </Badge>
    );
  };

  const getTotalRevenue = () => {
    return filteredOrders.reduce((sum, order) => sum + order.totalPrice, 0);
  };

  const getTimeAgo = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  const exportOrders = () => {
    const csvContent = [
      ['Order Number', 'Customer', 'Date', 'Status', 'Payment', 'Total', 'Items'].join(','),
      ...filteredOrders.map(order => [
        order.orderNumber,
        order.customerName,
        formatDate(order.timestamp),
        order.status,
        order.paymentStatus,
        order.totalPrice,
        order.items.length
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smart_cafe_orders_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="cafe-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-lg">
                <ShoppingCart className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Orders</p>
                <p className="text-xl text-foreground">{filteredOrders.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="cafe-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-success/10 p-2 rounded-lg">
                <DollarSign className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-xl text-foreground">{getTotalRevenue()} SAR</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="cafe-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-accent/10 p-2 rounded-lg">
                <Calendar className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Order Value</p>
                <p className="text-xl text-foreground">
                  {filteredOrders.length > 0 ? Math.round(getTotalRevenue() / filteredOrders.length) : 0} SAR
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="cafe-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-info/10 p-2 rounded-lg">
                <Clock className="w-5 h-5 text-info" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending Orders</p>
                <p className="text-xl text-foreground">
                  {filteredOrders.filter(o => o.status !== 'delivered').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="cafe-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-foreground">Orders Management</CardTitle>
            <Button onClick={exportOrders} variant="outline" size="sm" className="touch-target">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by order number or customer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-input-background border-border focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="preparing">Preparing</SelectItem>
                <SelectItem value="ready">Ready</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
              </SelectContent>
            </Select>

            <Select value={paymentFilter} onValueChange={(value: any) => setPaymentFilter(value)}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Payment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Payments</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="unpaid">Unpaid</SelectItem>
              </SelectContent>
            </Select>

            <Select value={dateFilter} onValueChange={(value: any) => setDateFilter(value)}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Date Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Orders Table */}
          <div className="border border-border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-secondary/50">
                  <TableHead className="text-foreground">Order #</TableHead>
                  <TableHead className="text-foreground">Customer</TableHead>
                  <TableHead className="text-foreground">Date & Time</TableHead>
                  <TableHead className="text-foreground">Items</TableHead>
                  <TableHead className="text-foreground">Status</TableHead>
                  <TableHead className="text-foreground">Payment</TableHead>
                  <TableHead className="text-foreground">Total</TableHead>
                  <TableHead className="text-foreground">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.id} className="hover:bg-secondary/20">
                    <TableCell className="text-primary">#{order.orderNumber}</TableCell>
                    <TableCell>
                      <div>
                        <div className="text-sm text-foreground flex items-center gap-2">
                          <Users className="w-3 h-3" />
                          {order.customerName}
                        </div>
                        {order.tableNumber && (
                          <div className="text-xs text-muted-foreground flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            Table {order.tableNumber}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      <div>{formatDate(order.timestamp)}</div>
                      <div className="text-xs">{getTimeAgo(order.timestamp)}</div>
                    </TableCell>
                    <TableCell className="text-sm text-foreground">
                      <Badge variant="outline">{order.items.length} item(s)</Badge>
                    </TableCell>
                    <TableCell>{getStatusBadge(order.status)}</TableCell>
                    <TableCell>{getPaymentBadge(order.paymentStatus)}</TableCell>
                    <TableCell className="text-foreground">{order.totalPrice} SAR</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedOrder(order)}
                              className="touch-target"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl bg-card border-border">
                            <DialogHeader>
                              <DialogTitle className="text-foreground">
                                Order Details - #{order.orderNumber}
                              </DialogTitle>
                            </DialogHeader>
                            {selectedOrder && (
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <p className="text-sm text-muted-foreground">Customer</p>
                                    <p className="text-foreground">{selectedOrder.customerName}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm text-muted-foreground">Date & Time</p>
                                    <p className="text-foreground">{formatDate(selectedOrder.timestamp)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm text-muted-foreground">Status</p>
                                    <div className="mt-1">{getStatusBadge(selectedOrder.status)}</div>
                                  </div>
                                  <div>
                                    <p className="text-sm text-muted-foreground">Payment</p>
                                    <div className="mt-1">{getPaymentBadge(selectedOrder.paymentStatus)}</div>
                                  </div>
                                  {selectedOrder.tableNumber && (
                                    <div className="col-span-2">
                                      <p className="text-sm text-muted-foreground">Table Number</p>
                                      <p className="text-foreground">{selectedOrder.tableNumber}</p>
                                    </div>
                                  )}
                                </div>

                                <div>
                                  <p className="text-sm text-muted-foreground mb-2">Items Ordered</p>
                                  <div className="space-y-2">
                                    {selectedOrder.items.map((item, index) => (
                                      <div key={index} className="p-3 bg-secondary rounded-lg">
                                        <div className="flex justify-between items-start">
                                          <div>
                                            <p className="text-foreground">{item.drinkName}</p>
                                            <p className="text-sm text-muted-foreground capitalize">
                                              <Badge variant="outline" className="mr-2">
                                                {item.size}
                                              </Badge>
                                              Qty: {item.quantity}
                                            </p>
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
                                              <p className="text-xs text-muted-foreground italic mt-1 bg-muted p-1 rounded">
                                                Note: {item.specialNotes}
                                              </p>
                                            )}
                                          </div>
                                          <p className="text-foreground">{item.price} SAR</p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                <div className="border-t border-border pt-4">
                                  <div className="flex justify-between items-center">
                                    <span className="text-lg text-foreground">Total:</span>
                                    <span className="text-xl text-foreground">{selectedOrder.totalPrice} SAR</span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>

                        <Select 
                          value={order.status}
                          onValueChange={(value: Order['status']) => onUpdateOrder(order.id, { status: value })}
                        >
                          <SelectTrigger className="w-24 h-8 touch-target">
                            <Edit className="w-3 h-3" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="preparing">Preparing</SelectItem>
                            <SelectItem value="ready">Ready</SelectItem>
                            <SelectItem value="delivered">Delivered</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {filteredOrders.length === 0 && (
              <div className="text-center py-8">
                <ShoppingCart className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No orders found matching your criteria</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}