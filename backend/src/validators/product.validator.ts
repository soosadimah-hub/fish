import { z } from 'zod';

export const createCategorySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  malayalamName: z.string().optional(),
  description: z.string().optional(),
  sortOrder: z.coerce.number().int().min(0).optional().default(0),
});

export const updateCategorySchema = createCategorySchema.partial().extend({
  isActive: z.boolean().optional(),
});

export const createProductSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  malayalamName: z.string().optional(),
  categoryId: z.string().min(1, 'Category is required'),
  description: z.string().optional(),
  pricePerKg: z.coerce.number().positive('Price must be positive'),
  availableStock: z.coerce.number().min(0).optional().default(0),
  minimumOrder: z.coerce.number().positive().optional().default(0.5),
  offerPrice: z.coerce.number().positive().optional().nullable(),
  barcode: z.string().optional(),
  status: z.boolean().optional().default(true),
  isPopular: z.boolean().optional().default(false),
  isTodaySpecial: z.boolean().optional().default(false),
});

export const updateProductSchema = createProductSchema.partial();

export const productQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  search: z.string().optional(),
  categoryId: z.string().optional(),
  status: z.enum(['true', 'false', 'all']).optional().default('all'),
  isPopular: z.enum(['true', 'false', 'all']).optional().default('all'),
  isTodaySpecial: z.enum(['true', 'false', 'all']).optional().default('all'),
  lowStock: z.enum(['true', 'false']).optional(),
  sortBy: z.enum(['name', 'pricePerKg', 'availableStock', 'createdAt']).optional().default('name'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('asc'),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductQueryInput = z.infer<typeof productQuerySchema>;
