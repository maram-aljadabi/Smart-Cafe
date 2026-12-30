import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Search, Filter, Grid, List, Star } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Card, CardContent } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { ProductCard } from './ProductCard';
import { CartSidebar } from './CartSidebar';
import { CustomerHeader } from './CustomerHeader';
import { OrderHistoryScreen } from './OrderHistoryScreen';
import RecommendationsPage from '../ai/RecommendationsPage';
import RecommendationsSidebar from '../ai/RecommendationsSidebar';
import { useAuth } from '../../contexts/AuthContext';
import { apiService } from '../../services/api';
import { Category, Product } from '../../types/database';
import { LoadingSpinner } from '../ui/LoadingSpinner';

export const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'popularity'>('name');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cart, setCart] = useState<Array<{ product: Product; quantity: number }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentScreen, setCurrentScreen] = useState<'menu' | 'orders' | 'settings' | 'recommendations'>('menu');
  const [isRecommendationsSidebarOpen, setIsRecommendationsSidebarOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [categoriesData, productsData] = await Promise.all([
        apiService.getCategories(),
        apiService.getProducts(undefined, true) // Only available products
      ]);
      
      // Ensure data is an array before setting state
      setCategories(Array.isArray(categoriesData) ? categoriesData : []);
      setProducts(Array.isArray(productsData) ? productsData : []);
    } catch (error) {
      console.error('Failed to load data:', error);
      // Set empty arrays as fallback
      setCategories([]);
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredProducts = (products || []).filter(product => {
    const matchesCategory = !selectedCategory || product.category === selectedCategory;
    const matchesSearch = !searchQuery || 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const sortedProducts = [...(filteredProducts || [])].sort((a, b) => {
    switch (sortBy) {
      case 'price':
        return a.price - b.price;
      case 'popularity':
        return Math.random() - 0.5; // Mock popularity sort
      default:
        return a.name.localeCompare(b.name, 'ar');
    }
  });

  const addToCart = (product: Product, quantity: number = 1) => {
    setCart(prev => {
      const existingItem = prev.find(item => item.product.id === product.id);
      if (existingItem) {
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  const updateCartQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      setCart(prev => prev.filter(item => item.product.id !== productId));
    } else {
      setCart(prev =>
        prev.map(item =>
          item.product.id === productId
            ? { ...item, quantity }
            : item
        )
      );
    }
  };

  const cartTotal = cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  const cartItemsCount = cart.reduce((total, item) => total + item.quantity, 0);

  const handleNavigation = (screen: 'menu' | 'orders' | 'settings' | 'recommendations') => {
    setCurrentScreen(screen);
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading menu..." />;
  }

  // Render different screens based on navigation
  if (currentScreen === 'orders') {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#fefcf8' }}>
        <CustomerHeader 
          user={user!} 
          cartItemsCount={cartItemsCount}
          onCartClick={() => setIsCartOpen(true)}
          onNavigate={handleNavigation}
          currentScreen={currentScreen}
        />
        <OrderHistoryScreen onBack={() => setCurrentScreen('menu')} />
        <CartSidebar
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          cart={cart}
          onUpdateQuantity={updateCartQuantity}
          total={cartTotal}
        />
      </div>
    );
  }

  if (currentScreen === 'recommendations') {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#fefcf8' }}>
        <CustomerHeader 
          user={user!} 
          cartItemsCount={cartItemsCount}
          onCartClick={() => setIsCartOpen(true)}
          onNavigate={handleNavigation}
          onRecommendationsClick={() => setIsRecommendationsSidebarOpen(true)}
          currentScreen={currentScreen}
        />
        <main className="pt-16 pb-6">
          <div className="container mx-auto px-4">
            <RecommendationsPage />
          </div>
        </main>
        <CartSidebar
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          cart={cart}
          onUpdateQuantity={updateCartQuantity}
          total={cartTotal}
        />
        <RecommendationsSidebar
          isOpen={isRecommendationsSidebarOpen}
          onClose={() => setIsRecommendationsSidebarOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#fefcf8' }}>
      <CustomerHeader 
        user={user!} 
        cartItemsCount={cartItemsCount}
        onCartClick={() => setIsCartOpen(true)}
        onNavigate={handleNavigation}
        currentScreen={currentScreen}
      />

      <main className="pt-16 pb-6">
        <div className="container mx-auto px-4">
          {/* Welcome Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl mb-2" style={{ color: '#8B4513' }}>
              Welcome {user?.name}
            </h1>
            <p className="text-gray-600">Discover our delicious menu of drinks and food</p>
          </motion.div>

          {/* Search and Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <Select value={sortBy} onValueChange={(value) => setSortBy(value as any)}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="price">Price</SelectItem>
                  <SelectItem value="popularity">Popularity</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex gap-2">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="icon"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  size="icon"
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Categories */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              <Button
                variant={!selectedCategory ? 'default' : 'outline'}
                onClick={() => setSelectedCategory(null)}
                className="whitespace-nowrap"
                style={{ 
                  backgroundColor: !selectedCategory ? '#8B4513' : undefined,
                  borderColor: '#D2691E'
                }}
              >
                All
              </Button>
              {(categories || []).map(category => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? 'default' : 'outline'}
                  onClick={() => setSelectedCategory(category.id)}
                  className="whitespace-nowrap"
                  style={{ 
                    backgroundColor: selectedCategory === category.id ? '#8B4513' : undefined,
                    borderColor: '#D2691E'
                  }}
                >
                  {category.name}
                </Button>
              ))}
            </div>
          </motion.div>

          {/* Products Grid/List */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {sortedProducts.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-gray-500">No products available</p>
              </Card>
            ) : (
              <div className={
                viewMode === 'grid' 
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
                  : 'space-y-4'
              }>
                {(sortedProducts || []).map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <ProductCard
                      product={product}
                      viewMode={viewMode}
                      onAddToCart={(quantity) => addToCart(product, quantity)}
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </main>

      {/* Cart Sidebar */}
      <CartSidebar
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={updateCartQuantity}
        total={cartTotal}
      />

      {/* Floating Cart Button for Mobile */}
      {cartItemsCount > 0 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="fixed bottom-6 left-6 z-40"
        >
          <Button
            size="lg"
            className="rounded-full shadow-lg"
            style={{ backgroundColor: '#8B4513' }}
            onClick={() => setIsCartOpen(true)}
          >
            <ShoppingCart className="h-6 w-6 ml-2" />
            {cartItemsCount}
          </Button>
        </motion.div>
      )}
    </div>
  );
};