import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { CreateCategoryInput, UpdateCategoryInput } from '../validators/product.validator';

function formatCategory(category: { createdAt: Date; updatedAt: Date; [key: string]: unknown }) {
  return {
    ...category,
    createdAt: category.createdAt.toISOString(),
    updatedAt: category.updatedAt.toISOString(),
    productCount: (category._count as { products: number } | undefined)?.products ?? 0,
    _count: undefined,
  };
}

export class CategoryService {
  static async getAll(includeInactive = false) {
    const categories = await prisma.category.findMany({
      where: includeInactive ? {} : { isActive: true },
      select: {
        id: true,
        name: true,
        malayalamName: true,
        description: true,
        image: true,
        sortOrder: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { products: true } },
      },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });

    return categories.map(formatCategory);
  }

  static async getById(id: string) {
    const category = await prisma.category.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        malayalamName: true,
        description: true,
        image: true,
        sortOrder: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { products: true } },
      },
    });

    if (!category) throw new AppError('Category not found', 404);
    return formatCategory(category);
  }

  static async create(input: CreateCategoryInput, userId?: string) {
    const category = await prisma.category.create({
      data: input,
      select: {
        id: true,
        name: true,
        malayalamName: true,
        description: true,
        image: true,
        sortOrder: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { products: true } },
      },
    });

    if (userId) {
      await prisma.auditLog.create({
        data: { userId, action: 'CREATE', entity: 'Category', entityId: category.id, newData: input as object },
      });
    }

    return formatCategory(category);
  }

  static async update(id: string, input: UpdateCategoryInput, userId?: string) {
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) throw new AppError('Category not found', 404);

    const category = await prisma.category.update({
      where: { id },
      data: input,
      select: {
        id: true,
        name: true,
        malayalamName: true,
        description: true,
        image: true,
        sortOrder: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { products: true } },
      },
    });

    if (userId) {
      await prisma.auditLog.create({
        data: { userId, action: 'UPDATE', entity: 'Category', entityId: id, oldData: existing as object, newData: input as object },
      });
    }

    return formatCategory(category);
  }

  static async delete(id: string, userId?: string) {
    const existing = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });
    if (!existing) throw new AppError('Category not found', 404);

    if (existing._count.products > 0) {
      const category = await prisma.category.update({
        where: { id },
        data: { isActive: false },
        select: {
          id: true, name: true, malayalamName: true, description: true, image: true,
          sortOrder: true, isActive: true, createdAt: true, updatedAt: true,
          _count: { select: { products: true } },
        },
      });
      return { ...formatCategory(category), message: 'Category deactivated (has products)' };
    }

    await prisma.category.delete({ where: { id } });

    if (userId) {
      await prisma.auditLog.create({
        data: { userId, action: 'DELETE', entity: 'Category', entityId: id },
      });
    }

    return { message: 'Category deleted successfully' };
  }

  static async uploadImage(id: string, filename: string, userId?: string) {
    const category = await prisma.category.update({
      where: { id },
      data: { image: filename },
      select: {
        id: true, name: true, malayalamName: true, description: true, image: true,
        sortOrder: true, isActive: true, createdAt: true, updatedAt: true,
        _count: { select: { products: true } },
      },
    });

    if (userId) {
      await prisma.auditLog.create({
        data: { userId, action: 'UPLOAD_IMAGE', entity: 'Category', entityId: id },
      });
    }

    return formatCategory(category);
  }
}
