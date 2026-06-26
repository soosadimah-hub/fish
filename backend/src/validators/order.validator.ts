import { z } from 'zod';

const orderItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().positive('Quantity must be positive'),
});

export const createOrderSchema = z.object({
  customerId: z.string().min(1, 'Customer is required').optional(),
  items: z.array(orderItemSchema).min(1, 'At least one item is required'),
  discountAmount: z.coerce.number().min(0).optional().default(0),
  deliveryCharge: z.coerce.number().min(0).optional(),
  notes: z.string().optional(),
});

export const updateOrderSchema = z.object({
  discountAmount: z.coerce.number().min(0).optional(),
  deliveryCharge: z.coerce.number().min(0).optional(),
  notes: z.string().optional(),
  items: z.array(orderItemSchema).min(1).optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    'PENDING',
    'ACCEPTED',
    'PREPARING',
    'PACKED',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
    'RETURNED',
  ]),
  cancelReason: z.string().optional(),
});

export const orderQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().optional(),
  status: z.string().optional(),
  customerId: z.string().optional(),
  paymentMethod: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  sortBy: z.enum(['createdAt', 'netAmount', 'orderNumber']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;
export type OrderQueryInput = z.infer<typeof orderQuerySchema>;
