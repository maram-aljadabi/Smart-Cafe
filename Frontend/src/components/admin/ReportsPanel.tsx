import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  BarChart3, 
  Download, 
  TrendingUp, 
  DollarSign, 
  Clock, 
  Star,
  Calendar,
  Activity,
  Target,
  Users,
  Coffee,
  ShoppingCart
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Order, MenuItem } from '../../App';

interface ReportsPanelProps {
  orders: Order[];
  menuItems: MenuItem[];
}

export function ReportsPanel({ orders, menuItems }: ReportsPanelProps) {
  const [timeRange, setTimeRange] = useState<'today' | 'week' | 'month' | 'year'>('today');
  const [activeChart, setActiveChart] = useState<'revenue' | 'orders' | 'categories'>('revenue');

  const getFilteredOrders = () => {
    const now = new Date();
    return orders.filter(order => {
      const orderDate = new Date(order.timestamp);
      
      switch (timeRange) {
        case 'today':
          return orderDate.toDateString() === now.toDateString();
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return orderDate >= weekAgo;
        case 'month':
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          return orderDate >= monthAgo;
        case 'year':
          const yearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
          return orderDate >= yearAgo;
        default:
          return true;
      }
    });
  };

  const filteredOrders = getFilteredOrders();
  const totalRevenue = filteredOrders.reduce((sum, order) => sum + order.totalPrice, 0);
  const avgOrderValue = filteredOrders.length > 0 ? totalRevenue / filteredOrders.length : 0;
  const paidOrders = filteredOrders.filter(order => order.paymentStatus === 'paid').length;
  const completionRate = filteredOrders.length > 0 
    ? Math.round((filteredOrders.filter(o => o.status === 'delivered').length / filteredOrders.length) * 100)
    : 0;

  const getChartData = () => {
    if (timeRange === 'today') {
      // Hourly data for today
      const hourlyData = Array.from({ length: 24 }, (_, hour) => {
        const hourOrders = filteredOrders.filter(order => 
          new Date(order.timestamp).getHours() === hour
        );
        const revenue = hourOrders.reduce((sum, order) => sum + order.totalPrice, 0);
        
        return {
          time: `${hour}:00`,
          orders: hourOrders.length,
          revenue,
          label: `${hour}:00 - ${hour + 1}:00`
        };
      });
      return hourlyData;
    } else {
      // Daily data for other ranges
      const days = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 365;
      const dailyData = Array.from({ length: days }, (_, dayIndex) => {
        const date = new Date();
        date.setDate(date.getDate() - (days - 1 - dayIndex));
        
        const dayOrders = filteredOrders.filter(order => {
          const orderDate = new Date(order.timestamp);
          return orderDate.toDateString() === date.toDateString();
        });
        
        const revenue = dayOrders.reduce((sum, order) => sum + order.totalPrice, 0);
        
        return {
          time: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          orders: dayOrders.length,
          revenue,
          label: date.toLocaleDateString()
        };
      });
      return dailyData;
    }
  };

  const chartData = getChartData();

  const getPopularItems = () => {
    const itemCounts = filteredOrders.flatMap(order => order.items)
      .reduce((acc, item) => {
        acc[item.drinkName] = (acc[item.drinkName] || 0) + item.quantity;
        return acc;
      }, {} as Record<string, number>);

    return Object.entries(itemCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5);
  };

  const popularItems = getPopularItems();

  const getCategoryData = () => {
    const categories = filteredOrders.flatMap(order => order.items)
      .reduce((acc, item) => {
        const menuItem = menuItems.find(m => m.name === item.drinkName);
        const category = menuItem?.category || 'other';
        acc[category] = (acc[category] || 0) + item.quantity;
        return acc;
      }, {} as Record<string, number>);

    const colors = ['#8B4513', '#D2691E', '#CD853F', '#DEB887', '#F5DEB3'];
    
    return Object.entries(categories).map(([category, count], index) => ({
      name: category,
      value: count,
      color: colors[index % colors.length]
    }));
  };

  const categoryData = getCategoryData();

  const getPeakHours = () => {
    const hourCounts = filteredOrders.reduce((acc, order) => {
      const hour = new Date(order.timestamp).getHours();
      acc[hour] = (acc[hour] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);

    return Object.entries(hourCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([hour, count]) => ({
        hour: `${hour}:00 - ${parseInt(hour) + 1}:00`,
        orders: count
      }));
  };

  const peakHours = getPeakHours();

  const exportReport = () => {
    const reportData = {
      timeRange,
      totalOrders: filteredOrders.length,
      totalRevenue,
      avgOrderValue,
      completionRate,
      paidOrders,
      popularItems,
      peakHours,
      categoryData,
      chartData,
      generatedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smart_cafe_report_${timeRange}_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <Card className="cafe-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-foreground">
              <BarChart3 className="w-5 h-5 text-primary" />
              Analytics & Reports
            </CardTitle>
            <div className="flex items-center gap-3">
              <Select value={timeRange} onValueChange={(value: any) => setTimeRange(value)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="year">This Year</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={exportReport} variant="outline" size="sm" className="touch-target">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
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
                <p className="text-xl text-foreground">{totalRevenue} SAR</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="cafe-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-accent/10 p-2 rounded-lg">
                <TrendingUp className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Order Value</p>
                <p className="text-xl text-foreground">{Math.round(avgOrderValue)} SAR</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="cafe-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-info/10 p-2 rounded-lg">
                <Target className="w-5 h-5 text-info" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completion Rate</p>
                <p className="text-xl text-foreground">{completionRate}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="cafe-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-warning/10 p-2 rounded-lg">
                <Coffee className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Menu Items</p>
                <p className="text-xl text-foreground">{menuItems.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <Card className="cafe-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-foreground">Performance Charts</CardTitle>
            <div className="flex gap-2">
              <Button 
                variant={activeChart === 'revenue' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveChart('revenue')}
                className="touch-target"
              >
                Revenue
              </Button>
              <Button 
                variant={activeChart === 'orders' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveChart('orders')}
                className="touch-target"
              >
                Orders
              </Button>
              <Button 
                variant={activeChart === 'categories' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveChart('categories')}
                className="touch-target"
              >
                Categories
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            {chartData && chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                {activeChart === 'revenue' && (
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="time" stroke="var(--muted-foreground)" />
                    <YAxis stroke="var(--muted-foreground)" />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'var(--card)',
                        border: '1px solid var(--border)',
                        borderRadius: '8px'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="var(--primary)" 
                      strokeWidth={2}
                      dot={{ fill: 'var(--primary)' }}
                    />
                  </LineChart>
                )}
                
                {activeChart === 'orders' && (
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="time" stroke="var(--muted-foreground)" />
                    <YAxis stroke="var(--muted-foreground)" />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'var(--card)',
                        border: '1px solid var(--border)',
                        borderRadius: '8px'
                      }}
                    />
                    <Bar dataKey="orders" fill="var(--accent)" />
                  </BarChart>
                )}
                
                {activeChart === 'categories' && categoryData && categoryData.length > 0 && (
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={120}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'var(--card)',
                        border: '1px solid var(--border)',
                        borderRadius: '8px'
                      }}
                    />
                  </PieChart>
                )}
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg text-foreground mb-2">No Data Available</h3>
                  <p className="text-muted-foreground">No data to display for the selected time period</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Popular Items */}
        <Card className="cafe-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <Star className="w-5 h-5 text-primary" />
              Top Selling Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {popularItems.length > 0 ? (
                popularItems.map(([item, count], index) => (
                  <div key={item} className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center text-sm">
                        {index + 1}
                      </div>
                      <span className="text-foreground">{item}</span>
                    </div>
                    <Badge variant="secondary">{count} sold</Badge>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-4">No data available for this period</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Peak Hours */}
        <Card className="cafe-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <Clock className="w-5 h-5 text-primary" />
              Peak Hours
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {peakHours.length > 0 ? (
                peakHours.map((peak, index) => (
                  <div key={peak.hour} className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-accent/10 text-accent rounded-full flex items-center justify-center text-sm">
                        {index + 1}
                      </div>
                      <span className="text-foreground">{peak.hour}</span>
                    </div>
                    <Badge variant="secondary">{peak.orders} orders</Badge>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-4">No data available for this period</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Distribution */}
      {categoryData.length > 0 && (
        <Card className="cafe-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <Activity className="w-5 h-5 text-primary" />
              Category Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {categoryData.map((category) => (
                <div key={category.name} className="text-center">
                  <div 
                    className="w-12 h-12 rounded-full mx-auto mb-2 flex items-center justify-center"
                    style={{ backgroundColor: `${category.color}20`, color: category.color }}
                  >
                    <Coffee className="w-6 h-6" />
                  </div>
                  <div className="text-sm text-foreground capitalize">{category.name}</div>
                  <div className="text-xs text-muted-foreground">{category.value} items</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}