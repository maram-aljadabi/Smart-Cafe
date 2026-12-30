import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { TrendingUp, TrendingDown, DollarSign, Users, ShoppingCart, Star, RefreshCw } from 'lucide-react';
import { apiService } from '../../services/api';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { toast } from 'sonner';

export const AnalyticsDashboard: React.FC = () => {
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('6months');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    loadAnalyticsData();
  }, [timeRange]);

  const loadAnalyticsData = async () => {
    try {
      setIsLoading(true);
      const data = await apiService.getAnalyticsData(timeRange);
      setAnalyticsData(data);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to load analytics data:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    loadAnalyticsData();
  };

  const handleTimeRangeChange = (value: string) => {
    setTimeRange(value);
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading analytics data..." />;
  }

  if (!analyticsData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-gray-500 mb-4">No data available</p>
          <button 
            onClick={handleRefresh}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const { monthly_sales, daily_orders, product_categories, top_products, kpis } = analyticsData;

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
            Analytics & Reports
          </h2>
          <p className="text-gray-600">Monitor performance and detailed statistics</p>
          {lastUpdated && (
            <p className="text-sm text-gray-500">
              Last updated: {lastUpdated.toLocaleString('en-US')}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Select value={timeRange} onValueChange={handleTimeRangeChange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1month">1 Month</SelectItem>
              <SelectItem value="3months">3 Months</SelectItem>
              <SelectItem value="6months">6 Months</SelectItem>
              <SelectItem value="1year">1 Year</SelectItem>
            </SelectContent>
          </Select>
          <button
            onClick={handleRefresh}
            className="p-2 rounded-lg border hover:bg-gray-50"
            title="Refresh Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Sales</p>
                <p className="text-2xl" style={{ color: '#8B4513' }}>
                  SAR {(kpis.total_revenue || 0).toLocaleString('en-US')}
                </p>
                <div className={`flex items-center gap-1 mt-1 text-sm ${(kpis.revenue_growth || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {(kpis.revenue_growth || 0) >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  <span>{(kpis.revenue_growth || 0) >= 0 ? '+' : ''}{kpis.revenue_growth || 0}%</span>
                </div>
              </div>
              <DollarSign className="w-8 h-8" style={{ color: '#D2691E' }} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Orders</p>
                <p className="text-2xl" style={{ color: '#8B4513' }}>
                  {(kpis.total_orders || 0).toLocaleString('ar-SA')}
                </p>
                <div className={`flex items-center gap-1 mt-1 text-sm ${(kpis.orders_growth || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {(kpis.orders_growth || 0) >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  <span>{(kpis.orders_growth || 0) >= 0 ? '+' : ''}{kpis.orders_growth || 0}%</span>
                </div>
              </div>
              <ShoppingCart className="w-8 h-8" style={{ color: '#D2691E' }} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Completed Orders</p>
                <p className="text-2xl" style={{ color: '#8B4513' }}>
                  {(kpis.completed_orders || 0).toLocaleString('ar-SA')}
                </p>
                <div className="flex items-center gap-1 mt-1 text-sm text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+{(kpis.completed_orders || 0) > 0 ? Math.round(((kpis.completed_orders || 0) / (kpis.total_orders || 1)) * 100) : 0}%</span>
                </div>
              </div>
              <Users className="w-8 h-8" style={{ color: '#D2691E' }} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Average Order Value</p>
                <p className="text-2xl" style={{ color: '#8B4513' }}>
                  SAR {(Number(kpis.avg_order_value) || 0).toFixed(2)}
                </p>
                <div className="flex items-center gap-1 mt-1 text-sm text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+{(kpis.avg_order_value || 0) > 0 ? Math.round(((kpis.avg_order_value || 0) / 100) * 100) : 0}%</span>
                </div>
              </div>
              <Star className="w-8 h-8" style={{ color: '#D2691E' }} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Sales Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthly_sales || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="sales" 
                  stroke="#8B4513" 
                  strokeWidth={3}
                  dot={{ fill: '#8B4513', strokeWidth: 2, r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Daily Orders */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={daily_orders || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="orders" fill="#D2691E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Product Categories */}
        <Card>
          <CardHeader>
            <CardTitle>Product Categories Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={product_categories || []}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {(product_categories || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card>
          <CardHeader>
            <CardTitle>Top Selling Products</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(top_products || []).map((product, index) => (
                <div key={product.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-6 h-6 rounded text-white text-xs flex items-center justify-center"
                      style={{ backgroundColor: '#8B4513' }}
                    >
                      {index + 1}
                    </div>
                    <span className="font-medium">{product.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-medium" style={{ color: '#D2691E' }}>
                      SAR {(Number(product.revenue) || 0).toLocaleString('en-US')}
                    </p>
                    <p className="text-sm text-gray-600">{product.sales || 0} units</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Orders Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Orders Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={monthly_sales || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Bar yAxisId="left" dataKey="sales" fill="#8B4513" name="Sales (SAR)" />
              <Bar yAxisId="right" dataKey="orders" fill="#D2691E" name="Number of Orders" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </motion.div>
  );
};