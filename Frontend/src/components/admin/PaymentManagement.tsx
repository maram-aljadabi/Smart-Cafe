import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, CheckCircle, XCircle, Clock, Eye, Download, ChevronDown } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { PaymentWithDetails } from '../../types/database';
import { apiService } from '../../services/api';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { toast } from 'sonner';

export const PaymentManagement: React.FC = () => {
  const [payments, setPayments] = useState<PaymentWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async () => {
    try {
      setIsLoading(true);
      const paymentsData = await apiService.getPayments();
      setPayments(paymentsData);
    } catch (error) {
      console.error('Failed to load payments:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async (format: 'excel' | 'pdf') => {
    try {
      const blob = await apiService.exportPayments(format);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `payments.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success(`Payments exported as ${format === 'pdf' ? 'PDF' : 'Excel'} successfully`);
    } catch (error) {
      console.error('Failed to export payments:', error);
      toast.error('Failed to export payments');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-3 h-3" />;
      case 'pending':
        return <Clock className="w-3 h-3" />;
      case 'failed':
        return <XCircle className="w-3 h-3" />;
      default:
        return <Clock className="w-3 h-3" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'pending':
        return 'Pending';
      case 'failed':
        return 'Failed';
      default:
        return 'Unknown';
    }
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading payments..." />;
  }

  const paymentsArray = Array.isArray(payments) ? payments : [];
  const totalAmount = paymentsArray.reduce((sum, payment) => sum + payment.amount, 0);
  const completedPayments = paymentsArray.filter(p => p.payment_status === 'completed');
  const pendingPayments = paymentsArray.filter(p => p.payment_status === 'pending');
  const failedPayments = paymentsArray.filter(p => p.payment_status === 'failed');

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
            Payment Management
          </h2>
          <p className="text-gray-600">Monitor and manage all payment operations</p>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Download className="w-4 h-4 ml-2" />
              Export Report
              <ChevronDown className="w-4 h-4 mr-2" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => handleExport('excel')}>
              <Download className="w-4 h-4 ml-2" />
              Export as Excel (.xlsx)
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleExport('pdf')}>
              <Download className="w-4 h-4 ml-2" />
              Export as PDF (.pdf)
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Payments</p>
                <p className="text-2xl" style={{ color: '#8B4513' }}>
                  SAR {totalAmount.toFixed(2)}
                </p>
              </div>
              <CreditCard className="w-8 h-8" style={{ color: '#D2691E' }} />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Completed Payments</p>
                <p className="text-2xl text-green-600">{completedPayments.length}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl text-yellow-600">{pendingPayments.length}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Failed Payments</p>
                <p className="text-2xl text-red-600">{failedPayments.length}</p>
              </div>
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Payments List ({paymentsArray.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {paymentsArray.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No payments to display</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction Number</TableHead>
                    <TableHead>Order Number</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Payment Method</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paymentsArray.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell>
                        <span className="font-mono text-sm">
                          {payment.transaction_number}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">
                          #{payment.order}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium" style={{ color: '#D2691E' }}>
                          SAR {payment.amount.toFixed(2)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {payment.payment_method_name}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={`${getStatusColor(payment.payment_status)} flex items-center gap-1 w-fit`}>
                          {getStatusIcon(payment.payment_status)}
                          {getStatusLabel(payment.payment_status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="icon">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>
                                Payment Details - {payment.transaction_number}
                              </DialogTitle>
                              <DialogDescription>
                                View complete payment transaction details
                              </DialogDescription>
                            </DialogHeader>
                            <PaymentDetailsView payment={payment} />
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

const PaymentDetailsView: React.FC<{ payment: PaymentWithDetails }> = ({ payment }) => (
  <div className="space-y-6">
    {/* Payment Info */}
    <div className="grid grid-cols-2 gap-4">
      <div>
        <p className="text-sm text-gray-600">Transaction Number</p>
        <p className="font-mono">{payment.transaction_number}</p>
      </div>
      <div>
        <p className="text-sm text-gray-600">Order Number</p>
        <p className="font-medium">#{payment.order}</p>
      </div>
      <div>
        <p className="text-sm text-gray-600">Amount</p>
        <p className="text-lg font-medium" style={{ color: '#D2691E' }}>
          SAR {payment.amount.toFixed(2)}
        </p>
      </div>
      <div>
        <p className="text-sm text-gray-600">Payment Method</p>
        <p className="font-medium">{payment.payment_method_name}</p>
      </div>
      <div>
        <p className="text-sm text-gray-600">Payment Status</p>
        <Badge className="mt-1">
          {payment.payment_status === 'completed' ? 'Completed' :
           payment.payment_status === 'pending' ? 'Pending' : 'Failed'}
        </Badge>
      </div>
    </div>

    {/* Receipt Image */}
    {payment.receipt_image && (
      <div>
        <p className="text-sm text-gray-600 mb-2">Receipt Image</p>
        <div className="border rounded-lg p-4 bg-gray-50">
          <img 
            src={payment.receipt_image} 
            alt="Payment Receipt"
            className="max-w-full h-auto rounded"
          />
        </div>
      </div>
    )}

    {/* Order Details */}
    <div>
      <p className="text-sm text-gray-600 mb-2">Order Details</p>
      <div className="border rounded-lg p-4 bg-gray-50">
        <div className="flex justify-between items-center mb-2">
          <span className="font-medium">Order #{payment.order_details.id}</span>
          <span className="text-sm text-gray-600">
            {payment.order_details.user_name}
          </span>
        </div>
        <div className="space-y-1">
          {payment.order_details.order_details.map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span>{item.product_name} × {item.quantity}</span>
              <span>SAR {(item.price_at_time * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div className="pt-2 mt-2 border-t border-gray-200">
          <div className="flex justify-between font-medium">
            <span>Total:</span>
            <span>SAR {payment.order_details.total_amount.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
);