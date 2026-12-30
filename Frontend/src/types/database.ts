// Database types matching Django models exactly

export interface User {
  id: number;
  name: string;
  phone: string;
  password_hash: string; // Backend field, not exposed to frontend
  address: string;
  role?: 'customer' | 'cashier' | 'admin'; // Added by backend during auth
}

export interface Category {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_available: boolean;
  category: number; // FK to Category
}

export interface OrderStatus {
  id: number;
  status_name: string;
}

export interface Order {
  id: number;
  order_date: string;
  notes: string;
  order_type: 'dine-in' | 'take-away' | 'delivery';
  table_number?: number;
  delivery_address?: string;
  user: number; // FK to User
  status: number; // FK to OrderStatus
}

export interface OrderDetail {
  id: number;
  order: number; // FK to Order
  product: number; // FK to Product
  quantity: number;
  price_at_time: number;
}

export interface PaymentMethod {
  id: number;
  method_name: string;
}

export interface Payment {
  id: number;
  transaction_number: string;
  receipt_image?: string;
  amount: number;
  payment_status: 'pending' | 'completed' | 'failed';
  payment_method: number; // FK to PaymentMethod
  order: number; // FK to Order
}

// API Response types
export interface LoginRequest {
  phone: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface SignUpRequest {
  name: string;
  phone: string;
  password: string;
  address: string;
}

export interface CreateOrderRequest {
  order_type: 'dine-in' | 'take-away' | 'delivery';
  notes: string;
  table_number?: number;
  delivery_address?: string;
  order_details: Array<{
    product: number;
    quantity: number;
    price_at_time: number;
  }>;
}

// Extended types for UI
export interface ProductWithCategory extends Product {
  category_name: string;
}

export interface OrderWithDetails extends Order {
  status_name: string;
  user_name: string;
  order_details: Array<OrderDetail & {
    product_name: string;
    product_image_url: string;
  }>;
  total_amount: number;
}

export interface PaymentWithDetails extends Payment {
  payment_method_name: string;
  order_details: OrderWithDetails;
}