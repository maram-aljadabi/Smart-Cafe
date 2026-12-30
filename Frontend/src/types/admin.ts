export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'cashier' | 'manager';
  status: 'active' | 'inactive';
  joinDate: Date;
  lastLogin?: Date;
}

export interface UserFormData {
  name: string;
  email: string;
  role: 'cashier' | 'manager';
  status: 'active' | 'inactive';
}

export interface SystemSettings {
  cafeName: string;
  workingHours: {
    open: string;
    close: string;
  };
  features: {
    guestMode: boolean;
    deliveryMode: boolean;
    recommendations: boolean;
  };
  language: 'en' | 'ar';
}