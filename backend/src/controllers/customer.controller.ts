import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { CustomerService } from '../services/customer.service';
import {
  createCustomerSchema,
  customerQuerySchema,
  updateCustomerSchema,
} from '../validators/customer.validator';

export const getCustomers = asyncHandler(async (req: AuthRequest, res: Response) => {
  const query = customerQuerySchema.parse(req.query);
  const result = await CustomerService.getAll(query);
  res.json({ success: true, ...result });
});

export const searchCustomers = asyncHandler(async (req: AuthRequest, res: Response) => {
  const q = (req.query.q as string) || '';
  const limit = parseInt(req.query.limit as string) || 10;
  const data = await CustomerService.search(q, limit);
  res.json({ success: true, data });
});

export const getCustomer = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = await CustomerService.getById(req.params.id as string);
  res.json({ success: true, data });
});

export const createCustomer = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = createCustomerSchema.parse(req.body);
  const data = await CustomerService.create(input, req.user?.id);
  res.status(201).json({ success: true, data });
});

export const updateCustomer = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = updateCustomerSchema.parse(req.body);
  const data = await CustomerService.update(req.params.id as string, input, req.user?.id);
  res.json({ success: true, data });
});

export const deleteCustomer = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = await CustomerService.delete(req.params.id as string, req.user?.id);
  res.json({ success: true, data, message: 'Customer deactivated successfully' });
});

export const getCustomerOrders = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const result = await CustomerService.getOrders(req.params.id as string, page, limit);
  res.json({ success: true, ...result });
});
