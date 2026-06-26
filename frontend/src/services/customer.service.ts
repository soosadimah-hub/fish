import api from './api';
import { Customer, Order, PaginatedResponse } from '@/types';

export interface CustomerWithStats extends Customer {
  orderCount?: number;
}

export interface CustomerDetail extends CustomerWithStats {
  recentOrders?: Pick<Order, 'id' | 'orderNumber' | 'status' | 'netAmount' | 'createdAt'>[];
}

export interface CustomerFormData {
  name: string;
  phone: string;
  whatsapp?: string;
  houseName?: string;
  street?: string;
  landmark?: string;
  pincode?: string;
  mapLocation?: string;
  latitude?: number | null;
  longitude?: number | null;
  notes?: string;
  isActive?: boolean;
}

export interface CustomerQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  pincode?: string;
  isActive?: 'true' | 'false' | 'all';
  sortBy?: 'name' | 'createdAt' | 'phone';
  sortOrder?: 'asc' | 'desc';
}

export const customerApi = {
  async getAll(params: CustomerQueryParams = {}) {
    const { data } = await api.get<PaginatedResponse<CustomerWithStats>>('/customers', { params });
    return data;
  },

  async search(q: string, limit = 10) {
    const { data } = await api.get('/customers/search', { params: { q, limit } });
    return data.data as Pick<Customer, 'id' | 'name' | 'phone' | 'whatsapp' | 'houseName' | 'pincode'>[];
  },

  async getById(id: string) {
    const { data } = await api.get(`/customers/${id}`);
    return data.data as CustomerDetail;
  },

  async create(payload: CustomerFormData) {
    const { data } = await api.post('/customers', payload);
    return data.data as Customer;
  },

  async update(id: string, payload: Partial<CustomerFormData>) {
    const { data } = await api.put(`/customers/${id}`, payload);
    return data.data as Customer;
  },

  async delete(id: string) {
    const { data } = await api.delete(`/customers/${id}`);
    return data;
  },

  async getOrders(id: string, page = 1, limit = 10) {
    const { data } = await api.get(`/customers/${id}/orders`, { params: { page, limit } });
    return data as PaginatedResponse<Order> & { success: boolean };
  },
};
