import { Prisma } from '@prisma/client';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';
import {
  CreateProductInput,
  ProductQueryInput,
  UpdateProductInput,
} from '../validators/product.validator';

const LOW_STOCK_THRESHOLD = 10;

const productSelect = {
  id: true,
  name: true,
  malayalamName: true,
  image: true,
  categoryId: true,
  description: true,
  pricePerKg: true,
  availableStock: true,
  minimumOrder: true,
  offerPrice: true,
  barcode: true,
  status: true,
  isPopular: true,
  isTodaySpecial: true,
  createdAt: true,
  updatedAt: true,
  category: {
    select: { id: true, name: true, malayalamName: true },
  },
};

function formatProduct(product: {
  pricePerKg: Prisma.Decimal;
  availableStock: Prisma.Decimal;
  minimumOrder: Prisma.Decimal;
  offerPrice: Prisma.Decimal | null;
  createdAt: Date;
  updatedAt: Date;
  [key: string]: unknown;
}) {
  const stock = Number(product.availableStock);
  return {
    ...product,
    pricePerKg: Number(product.pricePerKg),
    availableStock: stock,
    minimumOrder: Number(product.minimumOrder),
    offerPrice: product.offerPrice ? Number(product.offerPrice) : null,
    isLowStock: stock > 0 && stock <= LOW_STOCK_THRESHOLD,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}

export class ProductService {
  static async getAll(query: ProductQueryInput) {
    const {
      page, limit, search, categoryId, status, isPopular, isTodaySpecial, lowStock, sortBy, sortOrder,
    } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {};

    if (status !== 'all') where.status = status === 'true';
    if (categoryId) where.categoryId = categoryId;
    if (isPopular !== 'all') where.isPopular = isPopular === 'true';
    if (isTodaySpecial !== 'all') where.isTodaySpecial = isTodaySpecial === 'true';
    if (lowStock === 'true') {
      where.availableStock = { gt: 0, lte: LOW_STOCK_THRESHOLD };
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { malayalamName: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { barcode: { contains: search } },
        { category: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        select: productSelect,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      prisma.product.count({ where }),
    ]);

    return {
      data: products.map(formatProduct),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  static async search(q: string, limit = 10) {
    const products = await prisma.product.findMany({
      where: {
        status: true,
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { malayalamName: { contains: q, mode: 'insensitive' } },
          { barcode: { contains: q } },
        ],
      },
      select: productSelect,
      take: limit,
      orderBy: { name: 'asc' },
    });

    return products.map(formatProduct);
  }

  static async getById(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
      select: productSelect,
    });
    if (!product) throw new AppError('Product not found', 404);
    return formatProduct(product);
  }

  static async create(input: CreateProductInput, userId?: string) {
    const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
    if (!category) throw new AppError('Category not found', 404);

    const product = await prisma.product.create({
      data: {
        ...input,
        offerPrice: input.offerPrice ?? undefined,
      },
      select: productSelect,
    });

    if (input.availableStock && input.availableStock > 0) {
      await prisma.stockHistory.create({
        data: {
          productId: product.id,
          changeType: 'PURCHASE',
          quantity: input.availableStock,
          previousStock: 0,
          newStock: input.availableStock,
          notes: 'Initial stock',
        },
      });
    }

    if (userId) {
      await prisma.auditLog.create({
        data: { userId, action: 'CREATE', entity: 'Product', entityId: product.id, newData: input as object },
      });
    }

    return formatProduct(product);
  }

  static async update(id: string, input: UpdateProductInput, userId?: string) {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) throw new AppError('Product not found', 404);

    if (input.categoryId) {
      const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
      if (!category) throw new AppError('Category not found', 404);
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...input,
        offerPrice: input.offerPrice === null ? null : input.offerPrice,
      },
      select: productSelect,
    });

    if (input.availableStock !== undefined) {
      const prev = Number(existing.availableStock);
      const next = Number(input.availableStock);
      if (prev !== next) {
        await prisma.stockHistory.create({
          data: {
            productId: id,
            changeType: 'ADJUSTMENT',
            quantity: next - prev,
            previousStock: prev,
            newStock: next,
            notes: 'Manual stock adjustment',
          },
        });
      }
    }

    if (userId) {
      await prisma.auditLog.create({
        data: { userId, action: 'UPDATE', entity: 'Product', entityId: id, oldData: existing as object, newData: input as object },
      });
    }

    return formatProduct(product);
  }

  static async delete(id: string, userId?: string) {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) throw new AppError('Product not found', 404);

    const product = await prisma.product.update({
      where: { id },
      data: { status: false },
      select: productSelect,
    });

    if (userId) {
      await prisma.auditLog.create({
        data: { userId, action: 'DELETE', entity: 'Product', entityId: id },
      });
    }

    return formatProduct(product);
  }

  static async uploadImage(id: string, filename: string, userId?: string) {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) throw new AppError('Product not found', 404);

    const product = await prisma.product.update({
      where: { id },
      data: { image: filename },
      select: productSelect,
    });

    if (userId) {
      await prisma.auditLog.create({
        data: { userId, action: 'UPLOAD_IMAGE', entity: 'Product', entityId: id },
      });
    }

    return formatProduct(product);
  }

  static async deleteImage(id: string, userId?: string) {
    const product = await prisma.product.update({
      where: { id },
      data: { image: null },
      select: productSelect,
    });

    if (userId) {
      await prisma.auditLog.create({
        data: { userId, action: 'DELETE_IMAGE', entity: 'Product', entityId: id },
      });
    }

    return formatProduct(product);
  }
}
