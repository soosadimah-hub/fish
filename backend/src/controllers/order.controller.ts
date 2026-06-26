import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { asyncHandler, AppError } from '../middleware/errorHandler';
import { OrderService } from '../services/order.service';
import { SettingsService } from '../services/settings.service';
import {
  createOrderSchema,
  orderQuerySchema,
  updateOrderStatusSchema,
} from '../validators/order.validator';

export const getOrders = asyncHandler(async (req: AuthRequest, res: Response) => {
  const query = orderQuerySchema.parse(req.query);
  const result = await OrderService.getAll(query);
  res.json({ success: true, ...result });
});

export const getOrder = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = await OrderService.getById(req.params.id as string);
  res.json({ success: true, data });
});

export const createOrder = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = createOrderSchema.parse(req.body);
  if (!input.customerId && req.user?.role !== 'CUSTOMER') {
    throw new AppError('Customer is required', 400);
  }
  const data = await OrderService.create(input, req.user?.id, req.user?.role);
  res.status(201).json({ success: true, data });
});

export const updateOrderStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status, cancelReason } = updateOrderStatusSchema.parse(req.body);
  const data = await OrderService.updateStatus(
    req.params.id as string,
    status,
    cancelReason,
    req.user?.id
  );
  res.json({ success: true, data });
});

export const cancelOrder = asyncHandler(async (req: AuthRequest, res: Response) => {
  const cancelReason = req.body.cancelReason as string | undefined;
  const data = await OrderService.cancel(req.params.id as string, cancelReason, req.user?.id);
  res.json({ success: true, data });
});

export const previewBill = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { items, discountAmount, deliveryCharge } = req.body;
  const data = await OrderService.previewTotals(items, discountAmount, deliveryCharge);
  res.json({ success: true, data });
});

export const downloadInvoice = asyncHandler(async (req: AuthRequest, res: Response) => {
  await OrderService.downloadPdf(req.params.id as string, res);
});

export const getBillingSettings = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const data = await SettingsService.get();
  res.json({ success: true, data });
});
