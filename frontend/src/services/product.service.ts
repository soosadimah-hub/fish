import api from './api';
import { Category, Product, PaginatedResponse } from '@/types';

export interface CategoryWithCount extends Category {
  productCount?: number;
}

export interface ProductWithMeta extends Product {
  isLowStock?: boolean;
}

export interface ProductFormData {
  name: string;
  malayalamName?: string;
  categoryId: string;
  description?: string;
  pricePerKg: number;
  availableStock?: number;
  minimumOrder?: number;
  offerPrice?: number | null;
  barcode?: string;
  status?: boolean;
  isPopular?: boolean;
  isTodaySpecial?: boolean;
}

export interface CategoryFormData {
  name: string;
  malayalamName?: string;
  description?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  status?: 'true' | 'false' | 'all';
  isPopular?: 'true' | 'false' | 'all';
  isTodaySpecial?: 'true' | 'false' | 'all';
  lowStock?: 'true' | 'false';
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const categoryApi = {
  async getAll(includeInactive = true) {
    const { data } = await api.get('/categories', { params: { includeInactive } });
    return data.data as CategoryWithCount[];
  },

  async create(payload: CategoryFormData) {
    const { data } = await api.post('/categories', payload);
    return data.data as CategoryWithCount;
  },

  async update(id: string, payload: Partial<CategoryFormData>) {
    const { data } = await api.put(`/categories/${id}`, payload);
    return data.data as CategoryWithCount;
  },

  async delete(id: string) {
    const { data } = await api.delete(`/categories/${id}`);
    return data;
  },

  async uploadImage(id: string, file: File) {
    const formData = new FormData();
    formData.append('image', file);
    const { data } = await api.post(`/categories/${id}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data as CategoryWithCount;
  },
};

export const productApi = {
  async getAll(params: ProductQueryParams = {}) {
    const { data } = await api.get<PaginatedResponse<ProductWithMeta>>('/products', { params });
    return data;
  },

  async search(q: string, limit = 10) {
    const { data } = await api.get('/products/search', { params: { q, limit } });
    return data.data as ProductWithMeta[];
  },

  async getById(id: string) {
    const { data } = await api.get(`/products/${id}`);
    return data.data as ProductWithMeta;
  },

  async create(payload: ProductFormData) {
    const { data } = await api.post('/products', payload);
    return data.data as ProductWithMeta;
  },

  async update(id: string, payload: Partial<ProductFormData>) {
    const { data } = await api.put(`/products/${id}`, payload);
    return data.data as ProductWithMeta;
  },

  async delete(id: string) {
    const { data } = await api.delete(`/products/${id}`);
    return data;
  },

  async uploadImage(id: string, file: File) {
    const formData = new FormData();
    formData.append('image', file);
    const { data } = await api.post(`/products/${id}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data as ProductWithMeta;
  },

  async deleteImage(id: string) {
    const { data } = await api.delete(`/products/${id}/image`);
    return data.data as ProductWithMeta;
  },
};
