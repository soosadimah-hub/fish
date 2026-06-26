export type Role = 'ADMIN' | 'DELIVERY_BOY' | 'CUSTOMER';

export type OrderStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'PREPARING'
  | 'PACKED'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURNED';

export type PaymentMethod = 'CASH' | 'UPI' | 'GOOGLE_PAY' | 'PHONEPE' | 'PAYTM';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
export type DeliveryBoyStatus = 'AVAILABLE' | 'BUSY' | 'OFFLINE';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export interface Customer {
  id: string;
  userId?: string;
  name: string;
  phone: string;
  whatsapp?: string;
  houseName?: string;
  street?: string;
  landmark?: string;
  pincode?: string;
  mapLocation?: string;
  latitude?: number;
  longitude?: number;
  notes?: string;
  isActive: boolean;
  orderCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  malayalamName?: string;
  description?: string;
  image?: string;
  sortOrder: number;
  isActive: boolean;
  productCount?: number;
}

export interface Product {
  id: string;
  name: string;
  malayalamName?: string;
  image?: string;
  categoryId: string;
  category?: Category;
  description?: string;
  pricePerKg: number;
  availableStock: number;
  minimumOrder: number;
  offerPrice?: number | null;
  barcode?: string;
  status: boolean;
  isPopular: boolean;
  isTodaySpecial: boolean;
  isLowStock?: boolean;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  quantity: number;
  pricePerKg: number;
  totalPrice: number;
  product?: Product;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customer?: Customer;
  status: OrderStatus;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  deliveryCharge: number;
  netAmount: number;
  notes?: string;
  deliveryOtp?: string;
  otpVerified?: boolean;
  items: OrderItem[];
  payment?: Payment;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  orderId: string;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  transactionId?: string;
  receiptNumber?: string;
  paidAt?: string;
}

export interface DeliveryBoy {
  id: string;
  userId: string;
  photo?: string;
  name: string;
  phone: string;
  vehicleNumber?: string;
  licenseNumber?: string;
  status: DeliveryBoyStatus;
  isActive: boolean;
  currentLat?: number;
  currentLng?: number;
}

export interface DashboardStats {
  todaySales: number;
  todayOrders: number;
  pendingOrders: number;
  completedOrders: number;
  todayProfit: number;
  todayExpenses: number;
  availableFish: number;
  lowStockCount: number;
}

export interface Settings {
  id: string;
  shopName: string;
  gstNumber?: string;
  address?: string;
  phone?: string;
  email?: string;
  upiQrImage?: string;
  businessLogo?: string;
  billFooter?: string;
  deliveryCharge: number;
  taxRate: number;
  workingHours?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: { field: string; message: string }[];
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}
