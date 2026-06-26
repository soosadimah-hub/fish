import api from './api';
import { Order, OrderStatus, PaginatedResponse, Settings } from '@/types';

export interface CreateOrderPayload {
  customerId?: string;
  items: { productId: string; quantity: number }[];
  discountAmount?: number;
  deliveryCharge?: number;
  notes?: string;
}

export interface BillPreview {
  lineItems: Array<{
    productId: string;
    productName: string;
    quantity: number;
    pricePerKg: number;
    totalPrice: number;
  }>;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  deliveryCharge: number;
  netAmount: number;
  taxRate: number;
}

export interface OrderQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: OrderStatus | string;
  customerId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export const orderApi = {
  async getAll(params: OrderQueryParams = {}) {
    const { data } = await api.get<PaginatedResponse<Order>>('/orders', { params });
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get(`/orders/${id}`);
    return data.data as Order;
  },

  async create(payload: CreateOrderPayload) {
    const { data } = await api.post('/orders', payload);
    return data.data as Order;
  },

  async updateStatus(id: string, status: OrderStatus, cancelReason?: string) {
    const { data } = await api.patch(`/orders/${id}/status`, { status, cancelReason });
    return data.data as Order;
  },

  async cancel(id: string, cancelReason?: string) {
    const { data } = await api.delete(`/orders/${id}`, { data: { cancelReason } });
    return data.data as Order;
  },

  async previewBill(
    items: { productId: string; quantity: number }[],
    discountAmount = 0,
    deliveryCharge?: number
  ) {
    const { data } = await api.post('/orders/preview-bill', { items, discountAmount, deliveryCharge });
    return data.data as BillPreview;
  },

  async getBillingSettings() {
    const { data } = await api.get('/orders/billing-settings');
    return data.data as Settings;
  },

  getInvoiceUrl(id: string) {
    const token = localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken');
    const base = import.meta.env.VITE_API_URL || '/api';
    return `${base}/orders/${id}/invoice?token=${token}`;
  },

  async downloadInvoice(id: string) {
    const response = await api.get(`/orders/${id}/invoice`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `invoice-${id}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
