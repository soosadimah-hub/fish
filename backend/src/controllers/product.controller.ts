import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { asyncHandler, AppError } from '../middleware/errorHandler';
import { CategoryService } from '../services/category.service';
import { ProductService } from '../services/product.service';
import {
  createCategorySchema,
  createProductSchema,
  productQuerySchema,
  updateCategorySchema,
  updateProductSchema,
} from '../validators/product.validator';

// ─── Categories ──────────────────────────────────────────────────────────────

export const getCategories = asyncHandler(async (req: AuthRequest, res: Response) => {
  const includeInactive = req.query.includeInactive === 'true';
  const data = await CategoryService.getAll(includeInactive);
  res.json({ success: true, data });
});

export const getCategory = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = await CategoryService.getById(req.params.id as string);
  res.json({ success: true, data });
});

export const createCategory = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = createCategorySchema.parse(req.body);
  const data = await CategoryService.create(input, req.user?.id);
  res.status(201).json({ success: true, data });
});

export const updateCategory = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = updateCategorySchema.parse(req.body);
  const data = await CategoryService.update(req.params.id as string, input, req.user?.id);
  res.json({ success: true, data });
});

export const deleteCategory = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = await CategoryService.delete(req.params.id as string, req.user?.id);
  res.json({ success: true, ...data });
});

export const uploadCategoryImage = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.file) throw new AppError('No image file provided', 400);
  const data = await CategoryService.uploadImage(req.params.id as string, req.file.filename, req.user?.id);
  res.json({ success: true, data });
});

// ─── Products ────────────────────────────────────────────────────────────────

export const getProducts = asyncHandler(async (req: AuthRequest, res: Response) => {
  const query = productQuerySchema.parse(req.query);
  const result = await ProductService.getAll(query);
  res.json({ success: true, ...result });
});

export const searchProducts = asyncHandler(async (req: AuthRequest, res: Response) => {
  const q = (req.query.q as string) || '';
  const limit = parseInt(req.query.limit as string) || 10;
  const data = await ProductService.search(q, limit);
  res.json({ success: true, data });
});

export const getProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = await ProductService.getById(req.params.id as string);
  res.json({ success: true, data });
});

export const createProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = createProductSchema.parse(req.body);
  const data = await ProductService.create(input, req.user?.id);
  res.status(201).json({ success: true, data });
});

export const updateProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = updateProductSchema.parse(req.body);
  const data = await ProductService.update(req.params.id as string, input, req.user?.id);
  res.json({ success: true, data });
});

export const deleteProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = await ProductService.delete(req.params.id as string, req.user?.id);
  res.json({ success: true, data, message: 'Product deactivated successfully' });
});

export const uploadProductImage = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.file) throw new AppError('No image file provided', 400);
  const data = await ProductService.uploadImage(req.params.id as string, req.file.filename, req.user?.id);
  res.json({ success: true, data });
});

export const deleteProductImage = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = await ProductService.deleteImage(req.params.id as string, req.user?.id);
  res.json({ success: true, data });
});
