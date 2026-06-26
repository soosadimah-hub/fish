import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';

export class SettingsService {
  static async get() {
    let settings = await prisma.settings.findFirst();

    if (!settings) {
      settings = await prisma.settings.create({
        data: {
          id: 'default-settings',
          shopName: 'Kerala Fresh Fish Delivery',
        },
      });
    }

    return {
      id: settings.id,
      shopName: settings.shopName,
      gstNumber: settings.gstNumber,
      address: settings.address,
      phone: settings.phone,
      email: settings.email,
      upiQrImage: settings.upiQrImage,
      businessLogo: settings.businessLogo,
      billFooter: settings.billFooter,
      deliveryCharge: Number(settings.deliveryCharge),
      taxRate: Number(settings.taxRate),
      workingHours: settings.workingHours,
      currency: settings.currency,
    };
  }
}
