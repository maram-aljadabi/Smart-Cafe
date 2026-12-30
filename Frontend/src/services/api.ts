// REST API client; mock responses are available for local development only.

import { 
  User, 
  Category, 
  Product, 
  OrderStatus, 
  Order, 
  OrderDetail, 
  PaymentMethod, 
  Payment,
  LoginRequest,
  LoginResponse,
  SignUpRequest,
  CreateOrderRequest,
  ProductWithCategory,
  OrderWithDetails,
  PaymentWithDetails
} from '../types/database';

class ApiService {
  private baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';
  private token: string | null = null;
  private mockOrderData: OrderWithDetails[] | null = null;

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('auth_token');
    }
    return this.token;
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    // In development mode, use mock data directly
    // This can be changed later to connect to the real backend
    const useMockData = import.meta.env.DEV && import.meta.env.VITE_USE_MOCK_DATA === 'true';
    
    if (useMockData) {
      console.log('Using mock data for endpoint:', endpoint);
      return this.getMockResponse<T>(endpoint, options);
    }

    const url = `${this.baseUrl}${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        if (response.status === 401) {
          this.clearToken();
          localStorage.removeItem('auth_user');
          throw new Error('Authentication failed');
        }
        
        // Try to read error message from response
        let errorMessage = `Server error: ${response.status}`;
        let errorData = null;
        try {
          errorData = await response.json();
          
          // Handle different error messages
          if (errorData.detail) {
            errorMessage = errorData.detail;
          } else if (errorData.error) {
            errorMessage = errorData.error;
          } else if (errorData.message) {
            errorMessage = errorData.message;
          } else if (errorData.details) {
            // Handle error details from Django REST Framework
            const fieldErrors = Object.entries(errorData.details)
              .map(([field, errors]) => {
                const errorList = Array.isArray(errors) ? errors : [errors];
                return `${field}: ${errorList.join(', ')}`;
              })
              .join('; ');
            if (fieldErrors) {
              errorMessage = fieldErrors;
            }
          } else if (typeof errorData === 'object') {
            // Handle direct errors - prioritize specific errors
            if (errorData.phone) {
              errorMessage = errorData.phone;
            } else if (errorData.password) {
              errorMessage = errorData.password;
            } else if (errorData.password_confirm) {
              errorMessage = errorData.password_confirm;
            } else {
              const fieldErrors = Object.entries(errorData)
                .map(([field, errors]) => {
                  const errorList = Array.isArray(errors) ? errors : [errors];
                  return errorList.join(', ');
                })
                .join('; ');
              if (fieldErrors) {
                errorMessage = fieldErrors;
              }
            }
          }
        } catch {
          // If JSON reading fails, use default message
        }
        
        // Send errors as JSON string to handle in AuthContext
        if (errorData && typeof errorData === 'object') {
          throw new Error(JSON.stringify(errorData));
        } else {
          throw new Error(errorMessage);
        }
      }

      return await response.json();
    } catch (error) {
      console.warn('API call failed:', error);
      // Send original error instead of trying to use mock data
      throw error;
    }
  }

  private getMockResponse<T>(endpoint: string, options: RequestInit): T {
    // Handle PATCH requests for order updates
    if (options.method === 'PATCH' && endpoint.startsWith('/orders/')) {
      const orderId = Number(endpoint.split('/')[2]);
      const updates = options.body ? JSON.parse(options.body as string) : {};
      const order = this.getMockOrders().find(item => item.id === orderId);
      const statuses = this.getMockResponse<OrderStatus[]>('/order-statuses/', { method: 'GET' });
      const status = statuses.find(item => String(item.id) === String(updates.status));
      if (!order || !status) throw new Error('Order or status not found');
      order.status = status.id;
      order.status_name = status.status_name;
      return { ...order } as T;
    }

    // Handle POST requests for order creation
    if (options.method === 'POST' && endpoint === '/orders') {
      const body = options.body ? JSON.parse(options.body as string) : {};
      return {
        id: Date.now(),
        ...body,
        order_date: new Date().toISOString(),
        status: 1 // Default to "Pending"
      } as T;
    }

    // Handle POST requests for orders
    if (options.method === 'POST' && (endpoint === '/orders' || endpoint === '/orders/')) {
      const body = options.body ? JSON.parse(options.body as string) : {};
      return {
        id: Date.now(),
        ...body,
        order_date: new Date().toISOString(),
        status: 1 // Default to "Pending"
      } as T;
    }

    // Handle POST requests for payments
    if (options.method === 'POST' && (endpoint === '/payments' || endpoint === '/payments/')) {
      const body = options.body ? JSON.parse(options.body as string) : {};
      return {
        id: Date.now(),
        ...body
      } as T;
    }

    // Handle POST requests for users
    if (options.method === 'POST' && (endpoint === '/users' || endpoint === '/users/')) {
      const body = options.body ? JSON.parse(options.body as string) : {};
      const newUser = {
        id: Date.now(),
        ...body,
        password_hash: '', // Required by User type
        role: body.role || 'customer'
      };
      
      // Update saved data
      const currentUsers = this.getMockUsers();
      currentUsers.push(newUser);
      this.saveUsersToLocalStorage(currentUsers);
      
      return newUser as T;
    }

    // Handle PATCH requests for users
    if (options.method === 'PATCH' && endpoint.startsWith('/users/')) {
      const body = options.body ? JSON.parse(options.body as string) : {};
      const userId = parseInt(endpoint.split('/')[2]);
      
      // Update saved data
      const currentUsers = this.getMockUsers();
      const userIndex = currentUsers.findIndex(u => u.id === userId);
      if (userIndex !== -1) {
        currentUsers[userIndex] = { ...currentUsers[userIndex], ...body };
        this.saveUsersToLocalStorage(currentUsers);
      }
      
      return { success: true, message: 'User updated successfully' } as T;
    }

    // Handle DELETE requests for users
    if (options.method === 'DELETE' && endpoint.startsWith('/users/')) {
      const userId = parseInt(endpoint.split('/')[2]);
      
      // Update saved data
      const currentUsers = this.getMockUsers();
      const filteredUsers = currentUsers.filter(u => u.id !== userId);
      this.saveUsersToLocalStorage(filteredUsers);
      
      return { success: true, message: 'User deleted successfully' } as T;
    }

    // Handle POST requests for products
    if (options.method === 'POST' && (endpoint === '/products' || endpoint === '/products/')) {
      const body = options.body ? JSON.parse(options.body as string) : {};
      const newProduct = {
        id: Date.now(),
        ...body,
        is_available: body.is_available ?? true
      };
      
      // Update saved data
      const currentProducts = this.getMockProductsData();
      currentProducts.push(newProduct);
      this.saveProductsToLocalStorage(currentProducts);
      
      return newProduct as T;
    }

    // Handle PATCH requests for products
    if (options.method === 'PATCH' && endpoint.startsWith('/products/')) {
      const body = options.body ? JSON.parse(options.body as string) : {};
      const productId = parseInt(endpoint.split('/')[2]);
      
      // Update saved data
      const currentProducts = this.getMockProductsData();
      const productIndex = currentProducts.findIndex(p => p.id === productId);
      if (productIndex !== -1) {
        currentProducts[productIndex] = { ...currentProducts[productIndex], ...body };
        this.saveProductsToLocalStorage(currentProducts);
      }
      
      return { success: true, message: 'Product updated successfully' } as T;
    }

    // Handle DELETE requests for products
    if (options.method === 'DELETE' && endpoint.startsWith('/products/')) {
      const productId = parseInt(endpoint.split('/')[2]);
      
      // Update saved data
      const currentProducts = this.getMockProductsData();
      const filteredProducts = currentProducts.filter(p => p.id !== productId);
      this.saveProductsToLocalStorage(filteredProducts);
      
      return { success: true, message: 'Product deleted successfully' } as T;
    }

    // Handle settings
    if (endpoint === '/settings' || endpoint === '/settings/') {
      if (options.method === 'GET') {
        return {
          cafeName: 'Smart Café',
          cafeAddress: 'Riyadh, Saudi Arabia',
          cafePhone: '+966501234567',
          cafeEmail: 'info@smartcafe.sa',
          taxRate: 15,
          maxOrderItems: 10,
          preparationTime: 15,
          deliveryFee: 10,
          minOrderAmount: 25,
          emailNotifications: true,
          smsNotifications: true,
          pushNotifications: true,
          orderAlerts: true,
          autoBackup: true,
          backupFrequency: 'daily',
          sessionTimeout: 30,
          darkMode: false,
        } as T;
      } else if (options.method === 'POST') {
        return { success: true, message: 'Settings saved successfully' } as T;
      }
    }

    // Handle export functions
    if (endpoint.startsWith('/orders/export') || endpoint.startsWith('/payments/export')) {
      // Return a mock CSV blob for export
      const csvData = 'ID,Name,Date,Amount\n1,Sample Order,2024-01-01,25.00\n';
      const blob = new Blob([csvData], { type: 'text/csv' });
      return blob as T;
    }

    // Handle products with query parameters
    if (endpoint.startsWith('/products')) {
      const allProducts = this.getMockProductsData();
      
      // Parse query parameters
      const url = new URL(endpoint, 'http://localhost');
      const categoryFilter = url.searchParams.get('category');
      const availableFilter = url.searchParams.get('available');
      
      let filteredProducts = [...allProducts];
      
      // Filter by category if specified
      if (categoryFilter) {
        const categoryId = parseInt(categoryFilter);
        filteredProducts = filteredProducts.filter(p => p.category === categoryId);
      }
      
      // Filter by availability if specified
      if (availableFilter === 'true') {
        filteredProducts = filteredProducts.filter(p => p.is_available);
      }
      
      console.log(`Returning ${filteredProducts.length} products for endpoint: ${endpoint}`);
      return filteredProducts as T;
    }

    // Handle login and signup separately since they need body parameter
    if (endpoint === '/auth/login' || endpoint === '/auth/login/') {
      return this.getMockLoginResponse(options.body) as T;
    }
    
    if (endpoint === '/auth/signup' || endpoint === '/auth/signup/') {
      return this.getMockSignupResponse(options.body) as T;
    }

    // Mock data that matches Django model structure
    const mockResponses: Record<string, any> = {
      '/categories': [
        { id: 1, name: 'Hot Coffee' },
        { id: 2, name: 'Cold Drinks' },
        { id: 3, name: 'Ice Blended' },
        { id: 4, name: 'Desserts' },
        { id: 5, name: 'Pastries' }
      ],
      '/categories/': [
        { id: 1, name: 'Hot Coffee' },
        { id: 2, name: 'Cold Drinks' },
        { id: 3, name: 'Ice Blended' },
        { id: 4, name: 'Desserts' },
        { id: 5, name: 'Pastries' }
      ],
      '/products': [
        // Hot Coffee
        {
          id: 1,
          name: 'Americano',
          description: 'Classic americano coffee made from high-quality coffee beans',
          price: 15.00,
          image_url: '/images/menu/americano.jpg',
          is_available: true,
          category: 1
        },
        {
          id: 2,
          name: 'Cappuccino',
          description: 'Cappuccino coffee with frothed milk and creamy foam',
          price: 18.00,
          image_url: '/images/menu/cappuccino.jpg',
          is_available: true,
          category: 1
        },
        {
          id: 3,
          name: 'Mocha',
          description: 'Rich coffee blend with chocolate and steamed milk',
          price: 20.00,
          image_url: '/images/menu/mocha.jpg',
          is_available: true,
          category: 1
        },
        {
          id: 4,
          name: 'Espresso',
          description: 'Strong, concentrated coffee shot',
          price: 12.00,
          image_url: '/images/menu/espresso.jpg',
          is_available: true,
          category: 1
        },
        
        // Cold Drinks
        {
          id: 5,
          name: 'Iced Latte',
          description: 'Cold latte coffee with milk and ice',
          price: 16.00,
          image_url: '/images/menu/iced-latte.jpg',
          is_available: true,
          category: 2
        },
        {
          id: 6,
          name: 'Cold Brew',
          description: 'Smooth cold-brewed coffee served over ice',
          price: 17.00,
          image_url: '/images/menu/cold-brew.jpg',
          is_available: true,
          category: 2
        },
        {
          id: 7,
          name: 'Iced Tea',
          description: 'Refreshing iced tea with lemon',
          price: 14.00,
          image_url: '/images/menu/iced-tea.jpg',
          is_available: true,
          category: 2
        },
        
        // Ice Blended
        {
          id: 8,
          name: 'Frappuccino',
          description: 'Blended coffee drink with ice and whipped cream',
          price: 22.00,
          image_url: '/images/menu/frappuccino.jpg',
          is_available: true,
          category: 3
        },
        {
          id: 9,
          name: 'Caramel Frappé',
          description: 'Blended coffee with caramel sauce and ice',
          price: 24.00,
          image_url: '/images/menu/caramel-frappe.jpg',
          is_available: true,
          category: 3
        },
        {
          id: 10,
          name: 'Chocolate Smoothie',
          description: 'Rich chocolate smoothie with ice cream',
          price: 25.00,
          image_url: '/images/menu/chocolate-smoothie.jpg',
          is_available: true,
          category: 3
        },
        
        // Desserts
        {
          id: 11,
          name: 'Chocolate Cake',
          description: 'Rich chocolate cake with layers of cream',
          price: 25.00,
          image_url: '/images/menu/chocolate-cake.jpg',
          is_available: true,
          category: 4
        },
        {
          id: 12,
          name: 'Cheesecake',
          description: 'Creamy New York style cheesecake',
          price: 28.00,
          image_url: '/images/menu/cheesecake.jpg',
          is_available: true,
          category: 4
        },
        {
          id: 13,
          name: 'Tiramisu',
          description: 'Classic Italian coffee-flavored dessert',
          price: 30.00,
          image_url: '/images/menu/tiramisu.jpg',
          is_available: true,
          category: 4
        },
        
        // Pastries
        {
          id: 14,
          name: 'Croissant',
          description: 'Buttery, flaky pastry perfect with coffee',
          price: 12.00,
          image_url: '/images/menu/croissant.jpg',
          is_available: true,
          category: 5
        },
        {
          id: 15,
          name: 'Danish Pastry',
          description: 'Sweet pastry with fruit filling',
          price: 14.00,
          image_url: '/images/menu/danish-pastry.jpg',
          is_available: true,
          category: 5
        },
        {
          id: 16,
          name: 'Muffin',
          description: 'Fresh blueberry muffin',
          price: 10.00,
          image_url: '/images/menu/muffin.jpg',
          is_available: true,
          category: 5
        }
      ],
      '/order-statuses': [
        { id: 1, status_name: 'Pending' },
        { id: 2, status_name: 'Preparing' },
        { id: 3, status_name: 'Ready' },
        { id: 4, status_name: 'Completed' },
        { id: 5, status_name: 'Cancelled' }
      ],
      '/order-statuses/': [
        { id: 1, status_name: 'Pending' },
        { id: 2, status_name: 'Preparing' },
        { id: 3, status_name: 'Ready' },
        { id: 4, status_name: 'Completed' },
        { id: 5, status_name: 'Cancelled' }
      ],
      '/payment-methods': [
        { id: 1, method_name: 'Cash' },
        { id: 2, method_name: 'Credit Card' },
        { id: 3, method_name: 'Bank Transfer' },
        { id: 4, method_name: 'Digital Wallet' }
      ],
      '/payment-methods/': [
        { id: 1, method_name: 'Cash' },
        { id: 2, method_name: 'Credit Card' },
        { id: 3, method_name: 'Bank Transfer' },
        { id: 4, method_name: 'Digital Wallet' }
      ],
      '/orders': this.getMockOrders(),
      '/orders/': this.getMockOrders(),
      '/orders/active/': this.getMockActiveOrders(),
      '/payments': this.getMockPayments(),
      '/payments/': this.getMockPayments(),
      '/users': this.getMockUsers(),
      '/users/': this.getMockUsers(),
    };

    // Try exact match first, then try without trailing slash, then try with trailing slash
    let response = mockResponses[endpoint] || 
                  mockResponses[endpoint.split('?')[0]] ||
                  mockResponses[endpoint.replace(/\/$/, '')] ||
                  mockResponses[endpoint + '/'];
    
    if (!response) {
      throw new Error(`Mock response not found for ${endpoint}`);
    }
    
    return response as T;
  }

  private getMockProductsData() {
    // Try to get saved data from localStorage
    const savedProducts = localStorage.getItem('smart_cafe_products');
    if (savedProducts) {
      try {
        const products = JSON.parse(savedProducts);
        const oldImageUrls: Record<string, string> = {
          "https://images.unsplash.com/photo-1510591160862-de0fe9e1e8e6?w=400&h=400&fit=crop": "/images/menu/americano.jpg",
          "https://images.unsplash.com/photo-1566753323163-79e1b44b3e77?w=400&h=400&fit=crop": "/images/menu/cappuccino.jpg",
          "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop": "/images/menu/mocha.jpg",
          "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=400&h=400&fit=crop": "/images/menu/espresso.jpg",
          "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=400&fit=crop": "/images/menu/iced-latte.jpg",
          "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=400&h=400&fit=crop": "/images/menu/cold-brew.jpg",
          "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=400&fit=crop": "/images/menu/iced-tea.jpg",
          "https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=400&h=400&fit=crop": "/images/menu/frappuccino.jpg",
          "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400&h=400&fit=crop": "/images/menu/caramel-frappe.jpg",
          "https://images.unsplash.com/photo-1579952363873-27d3bfad9c0d?w=400&h=400&fit=crop": "/images/menu/chocolate-smoothie.jpg",
          "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=400&fit=crop": "/images/menu/chocolate-cake.jpg",
          "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400&h=400&fit=crop": "/images/menu/cheesecake.jpg",
          "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400&h=400&fit=crop": "/images/menu/tiramisu.jpg",
          "https://images.unsplash.com/photo-1555507036-ab794f773d83?w=400&h=400&fit=crop": "/images/menu/croissant.jpg",
          "https://images.unsplash.com/photo-1586985289906-406988974504?w=400&h=400&fit=crop": "/images/menu/danish-pastry.jpg",
          "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=400&h=400&fit=crop": "/images/menu/muffin.jpg"
        };
        return Array.isArray(products) ? products.map(product => ({ ...product, image_url: oldImageUrls[product.image_url] || product.image_url })) : [];
      } catch (error) {
        console.error('Error parsing saved products:', error);
      }
    }

    // Default data if no saved data exists
    const defaultProducts = [
      // Hot Coffee
      {
        id: 1,
        name: 'Americano',
        description: 'Classic americano coffee made from high-quality coffee beans',
        price: 15.00,
        image_url: '/images/menu/americano.jpg',
        is_available: true,
        category: 1
      },
      {
        id: 2,
        name: 'Cappuccino',
        description: 'Cappuccino coffee with frothed milk and creamy foam',
        price: 18.00,
        image_url: '/images/menu/cappuccino.jpg',
        is_available: true,
        category: 1
      },
      {
        id: 3,
        name: 'Mocha',
        description: 'Rich coffee blend with chocolate and steamed milk',
        price: 20.00,
        image_url: '/images/menu/mocha.jpg',
        is_available: true,
        category: 1
      },
      {
        id: 4,
        name: 'Espresso',
        description: 'Strong, concentrated coffee shot',
        price: 12.00,
        image_url: '/images/menu/espresso.jpg',
        is_available: true,
        category: 1
      },
      
      // Cold Drinks
      {
        id: 5,
        name: 'Iced Latte',
        description: 'Cold latte coffee with milk and ice',
        price: 16.00,
        image_url: '/images/menu/iced-latte.jpg',
        is_available: true,
        category: 2
      },
      {
        id: 6,
        name: 'Cold Brew',
        description: 'Smooth cold-brewed coffee served over ice',
        price: 17.00,
        image_url: '/images/menu/cold-brew.jpg',
        is_available: true,
        category: 2
      },
      {
        id: 7,
        name: 'Iced Tea',
        description: 'Refreshing iced tea with lemon',
        price: 14.00,
        image_url: '/images/menu/iced-tea.jpg',
        is_available: true,
        category: 2
      },
      
      // Ice Blended
      {
        id: 8,
        name: 'Frappuccino',
        description: 'Blended coffee drink with ice and whipped cream',
        price: 22.00,
        image_url: '/images/menu/frappuccino.jpg',
        is_available: true,
        category: 3
      },
      {
        id: 9,
        name: 'Caramel Frappé',
        description: 'Blended coffee with caramel sauce and ice',
        price: 24.00,
        image_url: '/images/menu/caramel-frappe.jpg',
        is_available: true,
        category: 3
      },
      {
        id: 10,
        name: 'Chocolate Smoothie',
        description: 'Rich chocolate smoothie with ice cream',
        price: 25.00,
        image_url: '/images/menu/chocolate-smoothie.jpg',
        is_available: true,
        category: 3
      },
      
      // Desserts
      {
        id: 11,
        name: 'Chocolate Cake',
        description: 'Rich chocolate cake with layers of cream',
        price: 25.00,
        image_url: '/images/menu/chocolate-cake.jpg',
        is_available: true,
        category: 4
      },
      {
        id: 12,
        name: 'Cheesecake',
        description: 'Creamy New York style cheesecake',
        price: 28.00,
        image_url: '/images/menu/cheesecake.jpg',
        is_available: true,
        category: 4
      },
      {
        id: 13,
        name: 'Tiramisu',
        description: 'Classic Italian coffee-flavored dessert',
        price: 30.00,
        image_url: '/images/menu/tiramisu.jpg',
        is_available: true,
        category: 4
      },
      
      // Pastries
      {
        id: 14,
        name: 'Croissant',
        description: 'Buttery, flaky pastry perfect with coffee',
        price: 12.00,
        image_url: '/images/menu/croissant.jpg',
        is_available: true,
        category: 5
      },
      {
        id: 15,
        name: 'Danish Pastry',
        description: 'Sweet pastry with fruit filling',
        price: 14.00,
        image_url: '/images/menu/danish-pastry.jpg',
        is_available: true,
        category: 5
      },
      {
        id: 16,
        name: 'Muffin',
        description: 'Fresh blueberry muffin',
        price: 10.00,
        image_url: '/images/menu/muffin.jpg',
        is_available: true,
        category: 5
      }
    ];

    // Save default data
    this.saveProductsToLocalStorage(defaultProducts);
    return defaultProducts;
  }

  private saveProductsToLocalStorage(products: any[]): void {
    localStorage.setItem('smart_cafe_products', JSON.stringify(products));
  }

  // Function to clear all saved data (system reset)
  public clearAllData(): void {
    localStorage.removeItem('smart_cafe_users');
    localStorage.removeItem('smart_cafe_products');
    console.log('All data cleared. System reset to default values.');
  }

  private getMockUserRole(body: any): string {
    try {
      if (!body) return 'customer';
      const { phone } = JSON.parse(body as string);
      if (!phone) return 'customer';
      
      // Test accounts as specified
      if (phone === '3333') return 'admin';
      if (phone === '2222') return 'cashier';
      if (phone === '1111') return 'customer';
      
      // Legacy accounts for compatibility
      if (phone.includes('555')) return 'admin';
      if (phone.includes('444')) return 'cashier';
      return 'customer';
    } catch {
      return 'customer';
    }
  }

  private getMockUserName(body: any): string {
    try {
      if (!body) return 'Customer User';
      const { phone } = JSON.parse(body as string);
      if (!phone) return 'Customer User';
      
      // Test accounts as specified
      if (phone === '3333') return 'Admin User';
      if (phone === '2222') return 'Cashier User';
      if (phone === '1111') return 'Customer User';
      
      // Legacy accounts for compatibility
      if (phone.includes('555')) return 'Admin User';
      if (phone.includes('444')) return 'Cashier User';
      return 'Customer User';
    } catch {
      return 'Customer User';
    }
  }

  private getMockLoginResponse(body: any): any {
    try {
      if (!body) {
        console.error('No request body provided for login');
        throw new Error('Login credentials are required');
      }
      
      let parsedBody;
      try {
        parsedBody = JSON.parse(body as string);
      } catch (parseError) {
        console.error('Failed to parse login request body:', parseError);
        throw new Error('Invalid request format');
      }
      
      const { phone, password } = parsedBody;
      
      if (!phone || !password) {
        console.error('Missing phone or password in request');
        throw new Error('Phone number and password are required');
      }
      
      // Validate test credentials
      const validCredentials = [
        { phone: '1111', password: '1234', role: 'customer', name: 'Customer User' },
        { phone: '2222', password: '1234', role: 'cashier', name: 'Cashier User' },
        { phone: '3333', password: '1234', role: 'admin', name: 'Admin User' }
      ];

      const credential = validCredentials.find(c => c.phone === phone && c.password === password);
      
      if (!credential) {
        throw new Error('Invalid phone number or password. Please check your credentials.');
      }

      const response = {
        user: {
          id: credential.phone === '1111' ? 1 : credential.phone === '2222' ? 2 : 3,
          name: credential.name,
          phone: credential.phone,
          password_hash: '', // Required by User type
          address: credential.phone === '1111' ? 'Riyadh, Saudi Arabia' : 
                  credential.phone === '2222' ? 'Jeddah, Saudi Arabia' : 
                  'Dammam, Saudi Arabia',
          role: credential.role
        },
        token: 'mock_jwt_token_' + Date.now()
      };
      
      console.log('Login successful:', response); // Debug log
      return response;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  private getMockSignupResponse(body: any): any {
    try {
      if (!body) {
        throw new Error('Signup data is required');
      }
      
      const userData = JSON.parse(body as string);
      
      if (!userData.name || !userData.phone || !userData.password || !userData.address) {
        throw new Error('All fields are required');
      }
      
      // Validate password
      if (userData.password.length < 6) {
        throw new Error(JSON.stringify({
          password: 'Password must be at least 6 characters long.'
        }));
      }
      
      // Common password check removed - allow common passwords
      
      // Password complexity check removed - allow letters only, numbers only, or mixed
      
      // Check if phone already exists (demo accounts)
      const existingPhones = [
        '1111', '2222', '3333', 
        '+966501234567', '+966502222222', '+966504444444',
        '+966505555555', '+966506666666', '+966507777777'
      ];
      
      if (existingPhones.includes(userData.phone)) {
        throw new Error(JSON.stringify({
          phone: 'This phone number is already registered. Please use another number or log in.'
        }));
      }

      return {
        user: {
          id: Date.now(),
          name: userData.name,
          phone: userData.phone,
          password_hash: '', // Required by User type
          address: userData.address,
          role: 'customer' // New users are customers by default
        },
        token: 'mock_jwt_token_' + Date.now()
      };
    } catch (error) {
      throw error;
    }
  }

  private getMockOrders(): OrderWithDetails[] {
    if (this.mockOrderData) return this.mockOrderData;
    return this.mockOrderData = [
      // Recent orders for all user types
      {
        id: 1,
        order_date: new Date().toISOString(),
        notes: 'No extra sugar',
        order_type: 'dine-in',
        table_number: 5,
        user: 1,
        status: 2,
        status_name: 'Preparing',
        user_name: 'Customer User',
        order_details: [
          {
            id: 1,
            order: 1,
            product: 1,
            quantity: 2,
            price_at_time: 15.00,
            product_name: 'Americano',
            product_image_url: '/images/menu/americano.jpg'
          }
        ],
        total_amount: 30.00
      },
      {
        id: 2,
        order_date: new Date(Date.now() - 1800000).toISOString(), // 30 min ago
        notes: 'Extra hot',
        order_type: 'take-away',
        user: 2,
        status: 3,
        status_name: 'Ready',
        user_name: 'Cashier User',
        order_details: [
          {
            id: 2,
            order: 2,
            product: 2,
            quantity: 1,
            price_at_time: 18.00,
            product_name: 'Cappuccino',
            product_image_url: '/images/menu/cappuccino.jpg'
          },
          {
            id: 3,
            order: 2,
            product: 11,
            quantity: 1,
            price_at_time: 25.00,
            product_name: 'Chocolate Cake',
            product_image_url: '/images/menu/chocolate-cake.jpg'
          }
        ],
        total_amount: 43.00
      },
      {
        id: 3,
        order_date: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
        notes: 'Large size please',
        order_type: 'dine-in',
        table_number: 3,
        user: 3,
        status: 1,
        status_name: 'Pending',
        user_name: 'Admin User',
        order_details: [
          {
            id: 4,
            order: 3,
            product: 5,
            quantity: 1,
            price_at_time: 16.00,
            product_name: 'Iced Latte',
            product_image_url: '/images/menu/iced-latte.jpg'
          },
          {
            id: 5,
            order: 3,
            product: 14,
            quantity: 2,
            price_at_time: 12.00,
            product_name: 'Croissant',
            product_image_url: '/images/menu/croissant.jpg'
          }
        ],
        total_amount: 40.00
      },
      {
        id: 4,
        order_date: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
        notes: '',
        order_type: 'take-away',
        user: 1,
        status: 4,
        status_name: 'Completed',
        user_name: 'Customer User',
        order_details: [
          {
            id: 6,
            order: 4,
            product: 3,
            quantity: 1,
            price_at_time: 20.00,
            product_name: 'Mocha',
            product_image_url: '/images/menu/mocha.jpg'
          }
        ],
        total_amount: 20.00
      },
      {
        id: 5,
        order_date: new Date(Date.now() - 10800000).toISOString(), // 3 hours ago
        notes: 'Less sweet',
        order_type: 'dine-in',
        table_number: 7,
        user: 2,
        status: 4,
        status_name: 'Completed',
        user_name: 'Cashier User',
        order_details: [
          {
            id: 7,
            order: 5,
            product: 8,
            quantity: 1,
            price_at_time: 22.00,
            product_name: 'Frappuccino',
            product_image_url: '/images/menu/frappuccino.jpg'
          }
        ],
        total_amount: 22.00
      },
      {
        id: 6,
        order_date: new Date(Date.now() - 14400000).toISOString(), // 4 hours ago
        notes: 'With extra foam',
        order_type: 'dine-in',
        table_number: 2,
        user: 3,
        status: 4,
        status_name: 'Completed',
        user_name: 'Admin User',
        order_details: [
          {
            id: 8,
            order: 6,
            product: 9,
            quantity: 1,
            price_at_time: 24.00,
            product_name: 'Caramel Frappé',
            product_image_url: '/images/menu/caramel-frappe.jpg'
          },
          {
            id: 9,
            order: 6,
            product: 13,
            quantity: 1,
            price_at_time: 30.00,
            product_name: 'Tiramisu',
            product_image_url: '/images/menu/tiramisu.jpg'
          }
        ],
        total_amount: 54.00
      }
    ];
  }

  private getMockActiveOrders(): OrderWithDetails[] {
    return this.getMockOrders().filter(order => 
      ['Pending', 'Preparing', 'Ready'].includes(order.status_name)
    );
  }

  private getMockPayments(): PaymentWithDetails[] {
    return [
      {
        id: 1,
        transaction_number: 'TXN123456789',
        amount: 30.00,
        payment_status: 'completed',
        payment_method: 2,
        order: 1,
        payment_method_name: 'Credit Card',
        order_details: this.getMockOrders()[0]
      }
    ];
  }

  private getMockUsers(): User[] {
    // Try to get saved data from localStorage
    const savedUsers = localStorage.getItem('smart_cafe_users');
    if (savedUsers) {
      try {
        return JSON.parse(savedUsers);
      } catch (error) {
        console.error('Error parsing saved users:', error);
      }
    }

    // Default data if no saved data exists
    const defaultUsers = [
      {
        id: 1,
        name: 'Ahmed Mohammed',
        phone: '+966501234567',
        password_hash: '',
        address: 'Riyadh, Saudi Arabia',
        role: 'customer'
      },
      {
        id: 2,
        name: 'Fatima Ahmed',
        phone: '+966502222222',
        password_hash: '',
        address: 'Jeddah, Saudi Arabia',
        role: 'customer'
      },
      {
        id: 3,
        name: 'Mohammed Ali',
        phone: '+966504444444',
        password_hash: '',
        address: 'Dammam, Saudi Arabia',
        role: 'cashier'
      },
      {
        id: 4,
        name: 'Sara Khalid',
        phone: '+966505555555',
        password_hash: '',
        address: 'Riyadh, Saudi Arabia',
        role: 'admin'
      },
      {
        id: 5,
        name: 'Abdullah Al-Saad',
        phone: '+966506666666',
        password_hash: '',
        address: 'Makkah, Saudi Arabia',
        role: 'customer'
      },
      {
        id: 6,
        name: 'Nora Al-Qahtani',
        phone: '+966507777777',
        password_hash: '',
        address: 'Khobar, Saudi Arabia',
        role: 'cashier'
      }
    ];

    // Save default data
    this.saveUsersToLocalStorage(defaultUsers);
    return defaultUsers;
  }

  private saveUsersToLocalStorage(users: User[]): void {
    localStorage.setItem('smart_cafe_users', JSON.stringify(users));
  }


  // Authentication
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await this.request<LoginResponse>('/auth/login/', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    // Handle different response formats
    if (response.access) {
      this.setToken(response.access);
    } else if (response.token) {
      this.setToken(response.token);
    } else {
      throw new Error('No token found in login response');
    }
    
    return response;
  }

  async signUp(userData: SignUpRequest): Promise<LoginResponse> {
    const response = await this.request<LoginResponse>('/auth/signup/', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    
    // Handle different response formats
    if (response.access) {
      this.setToken(response.access);
    } else if (response.token) {
      this.setToken(response.token);
    } else {
      throw new Error('No token found in signup response');
    }
    
    return response;
  }

  async logout(): Promise<void> {
    this.clearToken();
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    console.log('Fetching categories from endpoint: /categories/'); // Debug log
    const result = await this.request<any>('/categories/');
    console.log('Categories result:', result, 'Type:', typeof result, 'Is Array:', Array.isArray(result)); // Debug log
    
    // Handle pagination response from Django REST Framework
    if (result && typeof result === 'object' && 'results' in result) {
      console.log('Extracting results from pagination response:', result.results.length, 'categories');
      return result.results;
    }
    
    // Fallback for non-paginated response
    return Array.isArray(result) ? result : [];
  }

  // Products
  async getProducts(categoryId?: number, availableOnly?: boolean): Promise<Product[]> {
    let endpoint = '/products/';
    const params = new URLSearchParams();
    
    if (categoryId) params.append('category', categoryId.toString());
    if (availableOnly) params.append('available', 'true');
    
    if (params.toString()) {
      endpoint += '?' + params.toString();
    }
    
    console.log('Fetching products from endpoint:', endpoint); // Debug log
    const result = await this.request<any>(endpoint);
    console.log('Products result:', result, 'Type:', typeof result, 'Is Array:', Array.isArray(result)); // Debug log
    
    // Handle pagination response from Django REST Framework
    if (result && typeof result === 'object' && 'results' in result) {
      console.log('Extracting results from pagination response:', result.results.length, 'products');
      return result.results;
    }
    
    // Fallback for non-paginated response
    return Array.isArray(result) ? result : [];
  }

  async getProduct(id: number): Promise<Product> {
    return this.request<Product>(`/products/${id}/`);
  }

  // Orders
  async createOrder(orderData: CreateOrderRequest): Promise<Order> {
    const result = await this.request<any>('/orders/', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
    
    console.log('CreateOrder result:', result); // Debug log
    
    // Handle pagination response if needed
    if (result && typeof result === 'object' && 'results' in result) {
      console.log('Extracting order from pagination response');
      return result.results[0] || result;
    }
    
    // Ensure we have a valid order object with id
    if (!result || !result.id) {
      console.error('Invalid order response:', result);
      throw new Error('Failed to create order - invalid response');
    }
    
    return result;
  }

  async getOrders(userId?: number): Promise<OrderWithDetails[]> {
    let endpoint = '/orders/';
    if (userId) {
      endpoint += `?user_id=${userId}`;
    }
    
    const result = await this.request<any>(endpoint);
    
    // Handle pagination response from Django REST Framework
    if (result && typeof result === 'object' && 'results' in result) {
      console.log('Extracting results from pagination response:', result.results.length, 'orders');
      return result.results;
    }
    
    // Fallback for non-paginated response
    return Array.isArray(result) ? result : [];
  }

  async getActiveOrders(): Promise<OrderWithDetails[]> {
    const result = await this.request<any>('/orders/active/');
    
    // Handle pagination response from Django REST Framework
    if (result && typeof result === 'object' && 'results' in result) {
      console.log('Extracting results from pagination response:', result.results.length, 'active orders');
      return result.results;
    }
    
    // Fallback for non-paginated response
    return Array.isArray(result) ? result : [];
  }

  async updateOrder(id: number, updates: Partial<Order>): Promise<Order> {
    return this.request<Order>(`/orders/${id}/update_status/`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  // Order Statuses
  async getOrderStatuses(): Promise<OrderStatus[]> {
    const result = await this.request<any>('/order-statuses/');
    
    // Handle pagination response from Django REST Framework
    if (result && typeof result === 'object' && 'results' in result) {
      console.log('Extracting results from pagination response:', result.results.length, 'order statuses');
      return result.results;
    }
    
    // Fallback for non-paginated response
    return Array.isArray(result) ? result : [];
  }

  // Payment Methods
  async getPaymentMethods(): Promise<PaymentMethod[]> {
    const result = await this.request<any>('/payment-methods/');
    
    // Handle pagination response from Django REST Framework
    if (result && typeof result === 'object' && 'results' in result) {
      console.log('Extracting results from pagination response:', result.results.length, 'payment methods');
      return result.results;
    }
    
    // Fallback for non-paginated response
    return Array.isArray(result) ? result : [];
  }

  // Payments
  async createPayment(paymentData: Partial<Payment>): Promise<Payment> {
    console.log('Creating payment with data:', paymentData); // Debug log
    
    // Validate required fields
    if (!paymentData.order) {
      throw new Error('Order ID is required for payment creation');
    }
    
    const result = await this.request<any>('/payments/', {
      method: 'POST',
      body: JSON.stringify(paymentData),
    });
    
    console.log('CreatePayment result:', result); // Debug log
    
    // Handle pagination response if needed
    if (result && typeof result === 'object' && 'results' in result) {
      console.log('Extracting payment from pagination response');
      return result.results[0] || result;
    }
    
    // Ensure we have a valid payment object with id
    if (!result || !result.id) {
      console.error('Invalid payment response:', result);
      throw new Error('Failed to create payment - invalid response');
    }
    
    return result;
  }

  async getPayments(): Promise<PaymentWithDetails[]> {
    return this.request<PaymentWithDetails[]>('/payments/');
  }

  // Product Management
  async createProduct(productData: Partial<Product>): Promise<Product> {
    const result = await this.request<any>('/products/', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
    
    // Handle pagination response if needed
    if (result && typeof result === 'object' && 'results' in result) {
      return result.results[0] || result;
    }
    
    return result;
  }

  async updateProduct(id: number, productData: Partial<Product>): Promise<Product> {
    return this.request<Product>(`/products/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(productData),
    });
  }

  async deleteProduct(id: number): Promise<void> {
    await this.request<void>(`/products/${id}/`, {
      method: 'DELETE',
    });
  }

  async updateProductAvailability(id: number, isAvailable: boolean): Promise<Product> {
    return this.request<Product>(`/products/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify({ is_available: isAvailable }),
    });
  }

  // User Management
  async getUsers(): Promise<User[]> {
    const result = await this.request<any>('/users/');
    
    // Handle pagination response from Django REST Framework
    if (result && typeof result === 'object' && 'results' in result) {
      return result.results;
    }
    
    return Array.isArray(result) ? result : [];
  }

  async getUser(id: number): Promise<User> {
    return this.request<User>(`/users/${id}/`);
  }

  async createUser(userData: Partial<User>): Promise<User> {
    const result = await this.request<any>('/users/', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    
    // Handle pagination response if needed
    if (result && typeof result === 'object' && 'results' in result) {
      return result.results[0] || result;
    }
    
    return result;
  }

  async updateUser(id: number, userData: Partial<User>): Promise<User> {
    return this.request<User>(`/users/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(userData),
    });
  }

  async deleteUser(id: number): Promise<void> {
    await this.request<void>(`/users/${id}/`, {
      method: 'DELETE',
    });
  }

  // Export Functions
  async exportOrders(format: 'csv' | 'excel' | 'pdf' = 'excel'): Promise<Blob> {
    const response = await fetch(`${this.baseUrl}/orders/export/?format=${format}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.getToken()}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to export orders');
    }
    
    return response.blob();
  }

  async exportPayments(format: 'csv' | 'excel' | 'pdf' = 'excel'): Promise<Blob> {
    const response = await fetch(`${this.baseUrl}/payments/export/?format=${format}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.getToken()}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to export payments');
    }
    
    return response.blob();
  }

  // Analytics Functions
  async getAnalyticsData(timeRange: string = '6months'): Promise<any> {
    const response = await fetch(`${this.baseUrl}/analytics/dashboard/?range=${timeRange}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.getToken()}`,
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch analytics data');
    }
    
    return response.json();
  }

  // Settings Management
  async getSettings(): Promise<any> {
    return this.request<any>('/settings/');
  }

  // إضافة API methods للبيانات الحقيقية
  async getUsers(): Promise<User[]> {
    return this.request<User[]>('/users/');
  }

  async getDashboardSummary(): Promise<any> {
    return this.request<any>('/dashboard/summary/');
  }

  async saveSettings(settings: any): Promise<void> {
    await this.request<void>('/settings/', {
      method: 'POST',
      body: JSON.stringify(settings),
    });
  }

  // AI Service Methods
  async getAIHealth(): Promise<any> {
    return this.request<any>('/ai/health/');
  }

  async getAIRecommendations(count: number = 5): Promise<any> {
    return this.request<any>('/ai/recommendations/', {
      method: 'POST',
      body: JSON.stringify({ n: count }),
    });
  }

  async getCachedAIRecommendations(count: number = 5): Promise<any> {
    const params = new URLSearchParams({ n: count.toString() });
    return this.request<any>(`/ai/recommendations/cached/?${params}`);
  }

  async clearAICache(): Promise<any> {
    return this.request<any>('/ai/cache/clear/', {
      method: 'DELETE',
    });
  }
}

export const apiService = new ApiService();
