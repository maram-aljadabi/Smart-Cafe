import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  Users, 
  Package, 
  CreditCard, 
  Settings,
  TrendingUp,
  ShoppingCart,
  Clock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { AdminHeader } from './AdminHeader';
import { ProductManagement } from './ProductManagement';
import { OrderManagement } from './OrderManagement';
import { UserManagement } from './UserManagement';
import { PaymentManagement } from './PaymentManagement';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { SystemSettings } from './SystemSettings';
import AIInsights from './AIInsights';
import { useAuth } from '../../contexts/AuthContext';
import { apiService } from '../../services/api';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import RecommendationsSidebar from '../ai/RecommendationsSidebar';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    activeOrders: 0,
    totalProducts: 0,
    totalUsers: 0,
    completedOrders: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setIsLoading(true);
      
      // جعل جميع البيانات حقيقية
      const [orders, products, users, dashboardSummary] = await Promise.all([
        apiService.getOrders(),
        apiService.getProducts(),
        apiService.getUsers(),
        apiService.getDashboardSummary()
      ]);

      const ordersArray = Array.isArray(orders) ? orders : [];
      const productsArray = Array.isArray(products) ? products : [];
      // معالجة البيانات من API
      let usersArray: any[] = [];
      if (Array.isArray(users)) {
        usersArray = users;
      } else if (users && (users as any).results && Array.isArray((users as any).results)) {
        usersArray = (users as any).results;
      }
      
      // استخدام البيانات الحقيقية من API مع معالجة الأخطاء
      const totalRevenue = dashboardSummary?.total_revenue || ordersArray.reduce((sum, order) => sum + (Number(order.total_amount) || 0), 0);
      
      setStats({
        totalOrders: Number(dashboardSummary?.total_orders || ordersArray.length),
        totalRevenue: Number(totalRevenue),
        activeOrders: Number(dashboardSummary?.pending_orders || ordersArray.filter(o => !['completed', 'cancelled'].includes(o.status_name?.toLowerCase())).length),
        totalProducts: productsArray.length,
        totalUsers: usersArray.length, // بيانات حقيقية من API
        completedOrders: Number(dashboardSummary?.completed_orders || ordersArray.filter(o => o.status_name?.toLowerCase() === 'completed').length)
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
      // Fallback to basic data if API fails
      const [orders, products] = await Promise.all([
        apiService.getOrders().catch(() => []),
        apiService.getProducts().catch(() => [])
      ]);
      
      const ordersArray = Array.isArray(orders) ? orders : [];
      const productsArray = Array.isArray(products) ? products : [];
      
      setStats({
        totalOrders: ordersArray.length,
        totalRevenue: ordersArray.reduce((sum, order) => sum + (Number(order.total_amount) || 0), 0),
        activeOrders: ordersArray.filter(o => !['completed', 'cancelled'].includes(o.status_name?.toLowerCase())).length,
        totalProducts: productsArray.length,
        totalUsers: 0, // سيتم تحديثها عند نجاح API
        completedOrders: ordersArray.filter(o => o.status_name?.toLowerCase() === 'completed').length
      });
    } finally {
      setIsLoading(false);
    }
  };

  const StatCard: React.FC<{
    title: string;
    value: string | number;
    icon: React.ReactNode;
    trend?: string;
    trendUp?: boolean;
  }> = ({ title, value, icon, trend, trendUp }) => (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 mb-1">{title}</p>
            <p className="text-3xl" style={{ color: '#8B4513' }}>
              {typeof value === 'number' && title.includes('Total Revenue') 
                ? `${value.toFixed(2)}` 
                : value}
            </p>
            {trend && (
              <div className={`flex items-center gap-1 mt-2 text-sm ${
                trendUp ? 'text-green-600' : 'text-red-600'
              }`}>
                <TrendingUp className={`w-4 h-4 ${!trendUp && 'rotate-180'}`} />
                <span>{trend}</span>
              </div>
            )}
          </div>
          <div className="p-3 rounded-full bg-gray-100">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (isLoading) {
    return <LoadingSpinner text="Loading admin dashboard..." />;
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#fefcf8' }}>
      <AdminHeader user={user!} />

      <main className="pt-16 pb-6">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl mb-2" style={{ color: '#8B4513' }}>
              Admin Dashboard
            </h1>
            <p className="text-gray-600">Welcome {user?.name} - Comprehensive system management</p>
          </motion.div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="flex w-full flex-wrap gap-1 mb-8 p-1 bg-gray-100 rounded-lg overflow-x-auto">
              <TabsTrigger value="overview" className="flex-none px-3 py-2 text-sm font-medium">Overview</TabsTrigger>
              <TabsTrigger value="products" className="flex-none px-3 py-2 text-sm font-medium">Products</TabsTrigger>
              <TabsTrigger value="orders" className="flex-none px-3 py-2 text-sm font-medium">Orders</TabsTrigger>
              <TabsTrigger value="users" className="flex-none px-3 py-2 text-sm font-medium">Users</TabsTrigger>
              <TabsTrigger value="payments" className="flex-none px-3 py-2 text-sm font-medium">Payments</TabsTrigger>
              <TabsTrigger value="analytics" className="flex-none px-3 py-2 text-sm font-medium">Analytics</TabsTrigger>
              <TabsTrigger value="ai" className="flex-none px-3 py-2 text-sm font-medium">AI Insights</TabsTrigger>
              <TabsTrigger value="settings" className="flex-none px-3 py-2 text-sm font-medium">Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  <StatCard
                    title="Total Orders"
                    value={stats.totalOrders}
                    icon={<ShoppingCart className="w-6 h-6" style={{ color: '#8B4513' }} />}
                  />
                  
                  <StatCard
                    title="Total Revenue"
                    value={`$${(Number(stats.totalRevenue) || 0).toFixed(2)}`}
                    icon={<CreditCard className="w-6 h-6" style={{ color: '#D2691E' }} />}
                  />
                  
                  <StatCard
                    title="Active Orders"
                    value={stats.activeOrders}
                    icon={<Clock className="w-6 h-6" style={{ color: '#D2691E' }} />}
                  />
                  
                  <StatCard
                    title="Total Products"
                    value={stats.totalProducts}
                    icon={<Package className="w-6 h-6" style={{ color: '#8B4513' }} />}
                  />
                  
                  <StatCard
                    title="Total Users"
                    value={stats.totalUsers}
                    icon={<Users className="w-6 h-6" style={{ color: '#D2691E' }} />}
                  />
                  
                  <StatCard
                    title="Completed Orders"
                    value={stats.completedOrders}
                    icon={<BarChart3 className="w-6 h-6" style={{ color: '#8B4513' }} />}
                    trend="+15%"
                    trendUp={true}
                  />
                </div>

                {/* Quick Actions */}
                <Card>
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="p-4 text-center rounded-lg border-2 border-dashed hover:border-solid transition-colors"
                        style={{ borderColor: '#D2691E' }}
                        onClick={() => setActiveTab('products')}
                      >
                        <Package className="w-8 h-8 mx-auto mb-2" style={{ color: '#8B4513' }} />
                        <p className="text-sm">Add New Product</p>
                      </motion.button>
                      
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="p-4 text-center rounded-lg border-2 border-dashed hover:border-solid transition-colors"
                        style={{ borderColor: '#D2691E' }}
                        onClick={() => setActiveTab('orders')}
                      >
                        <ShoppingCart className="w-8 h-8 mx-auto mb-2" style={{ color: '#8B4513' }} />
                        <p className="text-sm">View Orders</p>
                      </motion.button>
                      
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="p-4 text-center rounded-lg border-2 border-dashed hover:border-solid transition-colors"
                        style={{ borderColor: '#D2691E' }}
                        onClick={() => setActiveTab('users')}
                      >
                        <Users className="w-8 h-8 mx-auto mb-2" style={{ color: '#8B4513' }} />
                        <p className="text-sm">Manage Users</p>
                      </motion.button>
                      
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="p-4 text-center rounded-lg border-2 border-dashed hover:border-solid transition-colors"
                        style={{ borderColor: '#D2691E' }}
                        onClick={() => setActiveTab('analytics')}
                      >
                        <BarChart3 className="w-8 h-8 mx-auto mb-2" style={{ color: '#8B4513' }} />
                        <p className="text-sm">View Analytics</p>
                      </motion.button>
                    </div>
                  </CardContent>
                </Card>

                {/* AI Recommendations Sidebar */}
                <div className="mt-6">
                  <RecommendationsSidebar 
                    count={3}
                    onRecommendationClick={(productId) => {
                      console.log('AI recommendation clicked:', productId);
                      // Navigate to product details or highlight in product management
                      setActiveTab('products');
                    }}
                  />
                </div>
              </motion.div>
            </TabsContent>

            <TabsContent value="products">
              <ProductManagement />
            </TabsContent>

            <TabsContent value="orders">
              <OrderManagement />
            </TabsContent>

            <TabsContent value="users">
              <UserManagement />
            </TabsContent>

            <TabsContent value="payments">
              <PaymentManagement />
            </TabsContent>

            <TabsContent value="analytics">
              <AnalyticsDashboard />
            </TabsContent>

            <TabsContent value="ai">
              <AIInsights />
            </TabsContent>

            <TabsContent value="settings">
              <SystemSettings />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
};