import { OrderStatus, Prisma } from '@prisma/client';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { SettingsService } from './settings.service';
import {
  CreateOrderInput,
  OrderQueryInput,
  UpdateOrderInput,
} from '../validators/order.validator';
import { generateInvoicePdf } from '../utils/invoicePdf';
import { Response } from 'express';

function generateOrderNumber(): string {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(Math.random() * 900) + 100;
  return `ORD-${dateStr}-${random}`;
}

function generateOtp(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

function formatOrder(order: {
  subtotal: Prisma.Decimal;
  taxAmount: Prisma.Decimal;
  discountAmount: Prisma.Decimal;
  deliveryCharge: Prisma.Decimal;
  netAmount: Prisma.Decimal;
  createdAt: Date;
  updatedAt: Date;
  deliveredAt?: Date | null;
  cancelledAt?: Date | null;
  items?: Array<{
    quantity: Prisma.Decimal;
    pricePerKg: Prisma.Decimal;
    totalPrice: Prisma.Decimal;
    [key: string]: unknown;
  }>;
  [key: string]: unknown;
}) {
  const { items = [], ...rest } = order;
  return {
    ...rest,
    subtotal: Number(order.subtotal),
    taxAmount: Number(order.taxAmount),
    discountAmount: Number(order.discountAmount),
    deliveryCharge: Number(order.deliveryCharge),
    netAmount: Number(order.netAmount),
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    deliveredAt: order.deliveredAt?.toISOString(),
    cancelledAt: order.cancelledAt?.toISOString(),
    items: items.map((item) => ({
      ...item,
      quantity: Number(item.quantity),
      pricePerKg: Number(item.pricePerKg),
      totalPrice: Number(item.totalPrice),
    })),
  };
}

const orderInclude = {
  customer: {
    select: {
      id: true, name: true, phone: true, whatsapp: true,
      houseName: true, street: true, landmark: true, pincode: true,
    },
  },
  items: {
    include: {
      product: { select: { id: true, name: true, image: true } },
    },
  },
  payment: true,
};

export class OrderService {
  static async calculateTotals(
    items: { productId: string; quantity: number }[],
    discountAmount = 0,
    deliveryChargeOverride?: number
  ) {
    const settings = await SettingsService.get();
    const deliveryCharge = deliveryChargeOverride ?? settings.deliveryCharge;
    const taxRate = settings.taxRate;

    let subtotal = 0;
    const lineItems: Array<{
      productId: string;
      productName: string;
      quantity: number;
      pricePerKg: number;
      totalPrice: number;
    }> = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({ where: { id: item.productId } });
      if (!product || !product.status) {
        throw new AppError(`Product not found or inactive: ${item.productId}`, 400);
      }
      if (Number(product.availableStock) < item.quantity) {
        throw new AppError(`Insufficient stock for ${product.name}. Available: ${product.availableStock} kg`, 400);
      }
      if (item.quantity < Number(product.minimumOrder)) {
        throw new AppError(`Minimum order for ${product.name} is ${product.minimumOrder} kg`, 400);
      }

      const pricePerKg = product.offerPrice ? Number(product.offerPrice) : Number(product.pricePerKg);
      const totalPrice = Math.round(pricePerKg * item.quantity * 100) / 100;

      lineItems.push({
        productId: product.id,
        productName: product.name,
        quantity: item.quantity,
        pricePerKg,
        totalPrice,
      });
      subtotal += totalPrice;
    }

    subtotal = Math.round(subtotal * 100) / 100;
    const taxAmount = Math.round((subtotal * taxRate) / 100 * 100) / 100;
    const netAmount = Math.round((subtotal + taxAmount + deliveryCharge - discountAmount) * 100) / 100;

    return { lineItems, subtotal, taxAmount, discountAmount, deliveryCharge, netAmount, taxRate };
  }

  static async getAll(query: OrderQueryInput) {
    const { page, limit, search, status, customerId, dateFrom, dateTo, sortBy, sortOrder } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.OrderWhereInput = {};
    if (status) where.status = status as OrderStatus;
    if (customerId) where.customerId = customerId;

    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = new Date(dateFrom);
      if (dateTo) where.createdAt.lte = new Date(dateTo + 'T23:59:59');
    }

    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { customer: { name: { contains: search, mode: 'insensitive' } } },
        { customer: { phone: { contains: search } } },
      ];
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: orderInclude,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      prisma.order.count({ where }),
    ]);

    return {
      data: orders.map(formatOrder),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  static async getById(id: string) {
    const order = await prisma.order.findUnique({
      where: { id },
      include: orderInclude,
    });
    if (!order) throw new AppError('Order not found', 404);
    return formatOrder(order);
  }

  static async create(input: CreateOrderInput, userId?: string, userRole?: string) {
    let customerId = input.customerId;

    if (userRole === 'CUSTOMER' && userId) {
      const customer = await prisma.customer.findFirst({ where: { userId } });
      if (!customer) throw new AppError('Customer profile not found', 404);
      customerId = customer.id;
    }

    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer || !customer.isActive) {
      throw new AppError('Customer not found or inactive', 404);
    }

    if (!customerId) {
      throw new AppError('Customer is required', 400);
    }

    const { lineItems, subtotal, taxAmount, discountAmount, deliveryCharge, netAmount } =
      await this.calculateTotals(input.items, input.discountAmount, input.deliveryCharge);

    const orderNumber = generateOrderNumber();
    const deliveryOtp = generateOtp();

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber,
          customerId: customerId,
          status: OrderStatus.PENDING,
          subtotal,
          taxAmount,
          discountAmount,
          deliveryCharge,
          netAmount,
          notes: input.notes,
          deliveryOtp,
          items: {
            create: lineItems.map((item) => ({
              productId: item.productId,
              productName: item.productName,
              quantity: item.quantity,
              pricePerKg: item.pricePerKg,
              totalPrice: item.totalPrice,
            })),
          },
          payment: {
            create: {
              method: 'CASH',
              status: 'PENDING',
              amount: netAmount,
            },
          },
        },
        include: orderInclude,
      });

      for (const item of lineItems) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product) continue;
        const prev = Number(product.availableStock);
        const next = Math.round((prev - item.quantity) * 1000) / 1000;
        await tx.product.update({
          where: { id: item.productId },
          data: { availableStock: next },
        });
        await tx.stockHistory.create({
          data: {
            productId: item.productId,
            changeType: 'SALE',
            quantity: -item.quantity,
            previousStock: prev,
            newStock: next,
            reference: orderNumber,
          },
        });
      }

      await tx.notification.create({
        data: {
          type: 'NEW_ORDER',
          title: 'New Order',
          message: `Order ${orderNumber} placed by ${customer.name}`,
          data: { orderId: created.id, orderNumber },
        },
      });

      return created;
    });

    if (userId) {
      await prisma.auditLog.create({
        data: { userId, action: 'CREATE', entity: 'Order', entityId: order.id, newData: input as object },
      });
    }

    return formatOrder(order);
  }

  static async updateStatus(
    id: string,
    status: OrderStatus,
    cancelReason?: string,
    userId?: string
  ) {
    const existing = await prisma.order.findUnique({ where: { id }, include: { items: true } });
    if (!existing) throw new AppError('Order not found', 404);

    const data: Prisma.OrderUpdateInput = { status };

    if (status === OrderStatus.DELIVERED) {
      data.deliveredAt = new Date();
    }
    if (status === OrderStatus.CANCELLED || status === OrderStatus.RETURNED) {
      data.cancelledAt = new Date();
      data.cancelReason = cancelReason;

      // Restore stock on cancel/return if was not already cancelled
      if (existing.status !== OrderStatus.CANCELLED && existing.status !== OrderStatus.RETURNED) {
        await prisma.$transaction(async (tx) => {
          for (const item of existing.items) {
            const product = await tx.product.findUnique({ where: { id: item.productId } });
            if (!product) continue;
            const prev = Number(product.availableStock);
            const qty = Number(item.quantity);
            const next = Math.round((prev + qty) * 1000) / 1000;
            await tx.product.update({
              where: { id: item.productId },
              data: { availableStock: next },
            });
            await tx.stockHistory.create({
              data: {
                productId: item.productId,
                changeType: 'RETURN',
                quantity: qty,
                previousStock: prev,
                newStock: next,
                reference: existing.orderNumber,
              },
            });
          }
        });
      }
    }

    const order = await prisma.order.update({
      where: { id },
      data,
      include: orderInclude,
    });

    if (userId) {
      await prisma.auditLog.create({
        data: { userId, action: 'STATUS_CHANGE', entity: 'Order', entityId: id, newData: { status, cancelReason } },
      });
    }

    return formatOrder(order);
  }

  static async cancel(id: string, cancelReason?: string, userId?: string) {
    return this.updateStatus(id, OrderStatus.CANCELLED, cancelReason, userId);
  }

  static async downloadPdf(id: string, res: Response) {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        customer: true,
        items: true,
      },
    });
    if (!order) throw new AppError('Order not found', 404);

    await generateInvoicePdf(
      {
        orderNumber: order.orderNumber,
        createdAt: order.createdAt,
        customer: order.customer,
        items: order.items.map((i) => ({
          productName: i.productName,
          quantity: Number(i.quantity),
          pricePerKg: Number(i.pricePerKg),
          totalPrice: Number(i.totalPrice),
        })),
        subtotal: Number(order.subtotal),
        taxAmount: Number(order.taxAmount),
        discountAmount: Number(order.discountAmount),
        deliveryCharge: Number(order.deliveryCharge),
        netAmount: Number(order.netAmount),
        notes: order.notes,
      },
      res
    );
  }

  static async previewTotals(
    items: { productId: string; quantity: number }[],
    discountAmount = 0,
    deliveryCharge?: number
  ) {
    const totals = await this.calculateTotals(items, discountAmount, deliveryCharge);
    return totals;
  }
}
