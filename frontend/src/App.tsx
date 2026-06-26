import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, AuthProvider } from '@/context/AppContext';
import { CartProvider } from '@/context/CartContext';
import { ProtectedRoute, GuestRoute } from '@/components/auth/ProtectedRoute';
import HomePage from '@/pages/HomePage';
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage';
import AdminLayout from '@/layouts/AdminLayout';
import DeliveryLayout from '@/layouts/DeliveryLayout';
import CustomerLayout from '@/layouts/CustomerLayout';
import AdminDashboard from '@/pages/admin/Dashboard';
import CustomersPage from '@/pages/admin/CustomersPage';
import ProductsPage from '@/pages/admin/ProductsPage';
import OrdersPage from '@/pages/admin/OrdersPage';
import CreateOrderPage from '@/pages/admin/CreateOrderPage';
import ShopPage from '@/pages/shop/ShopPage';
import CartPage from '@/pages/shop/CartPage';
import {
  DeliveryPage,
  ReportsPage,
  SettingsPage,
  DeliveryHome,
  DeliveryOrders,
  DeliveryProfile,
  ShopProfile,
} from '@/pages/PlaceholderPages';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<HomePage />} />

                <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
                <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
                <Route path="/forgot-password" element={<GuestRoute><ForgotPasswordPage /></GuestRoute>} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />

                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminDashboard />} />
                  <Route path="customers" element={<CustomersPage />} />
                  <Route path="products" element={<ProductsPage />} />
                  <Route path="orders" element={<OrdersPage />} />
                  <Route path="orders/new" element={<CreateOrderPage />} />
                  <Route path="delivery" element={<DeliveryPage />} />
                  <Route path="reports" element={<ReportsPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                </Route>

                <Route
                  path="/delivery"
                  element={
                    <ProtectedRoute allowedRoles={['DELIVERY_BOY']}>
                      <DeliveryLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<DeliveryHome />} />
                  <Route path="orders" element={<DeliveryOrders />} />
                  <Route path="profile" element={<DeliveryProfile />} />
                </Route>

                <Route
                  path="/shop"
                  element={
                    <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}>
                      <CustomerLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<ShopPage />} />
                  <Route path="cart" element={<CartPage />} />
                  <Route path="profile" element={<ShopProfile />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
