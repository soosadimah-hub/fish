import { Prisma } from '@prisma/client';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';
import {
  CreateCustomerInput,
  CustomerQueryInput,
  UpdateCustomerInput,
} from '../validators/customer.validator';

const customerSelect = {
  id: true,
  userId: true,
  name: true,
  phone: true,
  whatsapp: true,
  houseName: true,
  street: true,
  landmark: true,
  pincode: true,
  mapLocation: true,
  latitude: true,
  longitude: true,
  notes: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { orders: true } },
};

function formatCustomer(customer: {
  createdAt: Date;
  updatedAt: Date;
  [key: string]: unknown;
}) {
  return {
    ...customer,
    createdAt: customer.createdAt.toISOString(),
    updatedAt: customer.updatedAt.toISOString(),
    orderCount: (customer._count as { orders: number } | undefined)?.orders ?? 0,
    _count: undefined,
  };
}

export class CustomerService {
  static async getAll(query: CustomerQueryInput) {
    const { page, limit, search, pincode, isActive, sortBy, sortOrder } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.CustomerWhereInput = {};

    if (isActive !== 'all') {
      where.isActive = isActive === 'true';
    }

    if (pincode) {
      where.pincode = pincode;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
        { whatsapp: { contains: search } },
        { houseName: { contains: search, mode: 'insensitive' } },
        { street: { contains: search, mode: 'insensitive' } },
        { landmark: { contains: search, mode: 'insensitive' } },
        { pincode: { contains: search } },
      ];
    }

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        select: customerSelect,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      prisma.customer.count({ where }),
    ]);

    return {
      data: customers.map(formatCustomer),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async search(q: string, limit = 10) {
    const customers = await prisma.customer.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { phone: { contains: q } },
          { whatsapp: { contains: q } },
        ],
      },
      select: {
        id: true,
        name: true,
        phone: true,
        whatsapp: true,
        houseName: true,
        pincode: true,
      },
      take: limit,
      orderBy: { name: 'asc' },
    });

    return customers;
  }

  static async getById(id: string) {
    const customer = await prisma.customer.findUnique({
      where: { id },
      select: {
        ...customerSelect,
        orders: {
          take: 5,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            orderNumber: true,
            status: true,
            netAmount: true,
            createdAt: true,
          },
        },
      },
    });

    if (!customer) {
      throw new AppError('Customer not found', 404);
    }

    const { orders, ...rest } = customer;
    return {
      ...formatCustomer(rest),
      recentOrders: orders.map((o) => ({
        ...o,
        netAmount: Number(o.netAmount),
        createdAt: o.createdAt.toISOString(),
      })),
    };
  }

  static async create(input: CreateCustomerInput, userId?: string) {
    const existing = await prisma.customer.findUnique({
      where: { phone: input.phone },
    });
    if (existing) {
      throw new AppError('A customer with this phone number already exists', 409);
    }

    const customer = await prisma.customer.create({
      data: {
        name: input.name,
        phone: input.phone,
        whatsapp: input.whatsapp || input.phone,
        houseName: input.houseName,
        street: input.street,
        landmark: input.landmark,
        pincode: input.pincode || undefined,
        mapLocation: input.mapLocation || undefined,
        latitude: input.latitude ?? undefined,
        longitude: input.longitude ?? undefined,
        notes: input.notes,
      },
      select: customerSelect,
    });

    if (userId) {
      await prisma.auditLog.create({
        data: {
          userId,
          action: 'CREATE',
          entity: 'Customer',
          entityId: customer.id,
          newData: input as object,
        },
      });
    }

    return formatCustomer(customer);
  }

  static async update(id: string, input: UpdateCustomerInput, userId?: string) {
    const existing = await prisma.customer.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Customer not found', 404);
    }

    if (input.phone && input.phone !== existing.phone) {
      const phoneTaken = await prisma.customer.findUnique({
        where: { phone: input.phone },
      });
      if (phoneTaken) {
        throw new AppError('Phone number already in use', 409);
      }
    }

    const customer = await prisma.customer.update({
      where: { id },
      data: {
        ...input,
        whatsapp: input.whatsapp === '' ? undefined : input.whatsapp,
        pincode: input.pincode === '' ? null : input.pincode,
        mapLocation: input.mapLocation === '' ? null : input.mapLocation,
      },
      select: customerSelect,
    });

    if (userId) {
      await prisma.auditLog.create({
        data: {
          userId,
          action: 'UPDATE',
          entity: 'Customer',
          entityId: id,
          oldData: existing as object,
          newData: input as object,
        },
      });
    }

    return formatCustomer(customer);
  }

  static async delete(id: string, userId?: string) {
    const existing = await prisma.customer.findUnique({
      where: { id },
      include: { _count: { select: { orders: true } } },
    });

    if (!existing) {
      throw new AppError('Customer not found', 404);
    }

    // Soft delete to preserve order history
    const customer = await prisma.customer.update({
      where: { id },
      data: { isActive: false },
      select: customerSelect,
    });

    if (userId) {
      await prisma.auditLog.create({
        data: {
          userId,
          action: 'DELETE',
          entity: 'Customer',
          entityId: id,
        },
      });
    }

    return formatCustomer(customer);
  }

  static async getOrders(customerId: string, page = 1, limit = 10) {
    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) {
      throw new AppError('Customer not found', 404);
    }

    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: { customerId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          payment: { select: { method: true, status: true } },
          items: { select: { productName: true, quantity: true, totalPrice: true } },
        },
      }),
      prisma.order.count({ where: { customerId } }),
    ]);

    return {
      data: orders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        status: o.status,
        subtotal: Number(o.subtotal),
        netAmount: Number(o.netAmount),
        deliveryCharge: Number(o.deliveryCharge),
        createdAt: o.createdAt.toISOString(),
        deliveredAt: o.deliveredAt?.toISOString(),
        payment: o.payment
          ? { method: o.payment.method, status: o.payment.status }
          : null,
        items: o.items.map((i) => ({
          productName: i.productName,
          quantity: Number(i.quantity),
          totalPrice: Number(i.totalPrice),
        })),
      })),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }
}
