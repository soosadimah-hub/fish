import { PrismaClient, Role, OrderStatus, PaymentMethod, PaymentStatus, DeliveryBoyStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Kerala Fish Delivery database...');

  const hashedPassword = await bcrypt.hash('Admin@123', 12);

  // ─── Admin User ──────────────────────────────────────────────────────────
  const admin = await prisma.user.upsert({
    where: { email: 'admin@keralafish.com' },
    update: {},
    create: {
      email: 'admin@keralafish.com',
      password: hashedPassword,
      name: 'Shop Admin',
      phone: '9876543210',
      role: Role.ADMIN,
    },
  });

  // ─── Delivery Boy Users ──────────────────────────────────────────────────
  const deliveryUser1 = await prisma.user.upsert({
    where: { email: 'rajesh@keralafish.com' },
    update: {},
    create: {
      email: 'rajesh@keralafish.com',
      password: hashedPassword,
      name: 'Rajesh Kumar',
      phone: '9876543211',
      role: Role.DELIVERY_BOY,
    },
  });

  const deliveryUser2 = await prisma.user.upsert({
    where: { email: 'suresh@keralafish.com' },
    update: {},
    create: {
      email: 'suresh@keralafish.com',
      password: hashedPassword,
      name: 'Suresh Nair',
      phone: '9876543212',
      role: Role.DELIVERY_BOY,
    },
  });

  // ─── Customer Users ──────────────────────────────────────────────────────
  const customerUser = await prisma.user.upsert({
    where: { email: 'customer@example.com' },
    update: {},
    create: {
      email: 'customer@example.com',
      password: hashedPassword,
      name: 'Anil Menon',
      phone: '9876543213',
      role: Role.CUSTOMER,
    },
  });

  // ─── Settings ────────────────────────────────────────────────────────────
  await prisma.settings.upsert({
    where: { id: 'default-settings' },
    update: {},
    create: {
      id: 'default-settings',
      shopName: 'Kerala Fresh Fish Delivery',
      gstNumber: '32AABCU9603R1ZM',
      address: 'Marine Drive, Kochi, Kerala 682001',
      phone: '0484-1234567',
      email: 'info@keralafish.com',
      billFooter: 'Thank you for choosing Kerala Fresh Fish! 🐟',
      deliveryCharge: 50,
      taxRate: 5,
      workingHours: '6:00 AM - 8:00 PM',
    },
  });

  // ─── Fish Categories ───────────────────────────────────────────────────────
  const categories = [
    { name: 'Ayala', malayalamName: 'അയല', sortOrder: 1 },
    { name: 'Mathi', malayalamName: 'മത്തി', sortOrder: 2 },
    { name: 'Choora', malayalamName: 'ചൂര', sortOrder: 3 },
    { name: 'Konju', malayalamName: 'കൊഞ്ച്', sortOrder: 4 },
    { name: 'Njandu', malayalamName: 'ഞണ്ട്', sortOrder: 5 },
    { name: 'Karimeen', malayalamName: 'കരിമീൻ', sortOrder: 6 },
    { name: 'Neymeen', malayalamName: 'നെയ്മീൻ', sortOrder: 7 },
    { name: 'King Fish', malayalamName: 'കിംഗ് ഫിഷ്', sortOrder: 8 },
    { name: 'Chemmeen', malayalamName: 'ചെമ്മീൻ', sortOrder: 9 },
    { name: 'Squid', malayalamName: 'കണവ', sortOrder: 10 },
    { name: 'Prawns', malayalamName: 'ചെമ്മീൻ', sortOrder: 11 },
    { name: 'Crab', malayalamName: 'ഞണ്ട്', sortOrder: 12 },
    { name: 'Tuna', malayalamName: 'ചൂര', sortOrder: 13 },
    { name: 'Anchovy', malayalamName: 'നത്തോലി', sortOrder: 14 },
    { name: 'Pearl Spot', malayalamName: 'കരിമീൻ', sortOrder: 15 },
  ];

  const categoryMap: Record<string, string> = {};
  for (const cat of categories) {
    const created = await prisma.category.upsert({
      where: { name: cat.name },
      update: {},
      create: cat,
    });
    categoryMap[cat.name] = created.id;
  }

  // ─── Products ────────────────────────────────────────────────────────────
  const products = [
    { name: 'Fresh Ayala', malayalamName: 'പുതിയ അയല', category: 'Ayala', pricePerKg: 180, stock: 25, isPopular: true },
    { name: 'Mathi (Sardine)', malayalamName: 'മത്തി', category: 'Mathi', pricePerKg: 120, stock: 40, isPopular: true },
    { name: 'Choora (Tuna)', malayalamName: 'ചൂര', category: 'Choora', pricePerKg: 350, stock: 15, isTodaySpecial: true },
    { name: 'Konju (Shrimp)', malayalamName: 'കൊഞ്ച്', category: 'Konju', pricePerKg: 450, stock: 10, offerPrice: 420 },
    { name: 'Njandu (Crab)', malayalamName: 'ഞണ്ട്', category: 'Njandu', pricePerKg: 600, stock: 8 },
    { name: 'Karimeen (Pearl Spot)', malayalamName: 'കരിമീൻ', category: 'Karimeen', pricePerKg: 500, stock: 12, isPopular: true, isTodaySpecial: true },
    { name: 'Neymeen (Seer Fish)', malayalamName: 'നെയ്മീൻ', category: 'Neymeen', pricePerKg: 800, stock: 6 },
    { name: 'King Fish', malayalamName: 'കിംഗ് ഫിഷ്', category: 'King Fish', pricePerKg: 700, stock: 8 },
    { name: 'Chemmeen (Prawns)', malayalamName: 'ചെമ്മീൻ', category: 'Chemmeen', pricePerKg: 550, stock: 18, isPopular: true },
    { name: 'Squid (Kanava)', malayalamName: 'കണവ', category: 'Squid', pricePerKg: 380, stock: 14 },
    { name: 'Anchovy (Netholi)', malayalamName: 'നത്തോലി', category: 'Anchovy', pricePerKg: 150, stock: 30 },
    { name: 'Tuna Steak', malayalamName: 'ട്യൂണ സ്റ്റേക്ക്', category: 'Tuna', pricePerKg: 400, stock: 10, offerPrice: 370 },
  ];

  const productMap: Record<string, string> = {};
  for (const prod of products) {
    const created = await prisma.product.upsert({
      where: { barcode: `FISH-${prod.name.replace(/\s/g, '-').toUpperCase()}` },
      update: {},
      create: {
        name: prod.name,
        malayalamName: prod.malayalamName,
        categoryId: categoryMap[prod.category],
        pricePerKg: prod.pricePerKg,
        availableStock: prod.stock,
        offerPrice: prod.offerPrice ?? null,
        isPopular: prod.isPopular ?? false,
        isTodaySpecial: prod.isTodaySpecial ?? false,
        barcode: `FISH-${prod.name.replace(/\s/g, '-').toUpperCase()}`,
        description: `Fresh ${prod.name} delivered daily from Kerala coast`,
      },
    });
    productMap[prod.name] = created.id;
  }

  // ─── Customers ─────────────────────────────────────────────────────────────
  const customers = [
    {
      name: 'Anil Menon',
      phone: '9876543213',
      whatsapp: '9876543213',
      houseName: 'Menon Villa',
      street: 'MG Road',
      landmark: 'Near Lulu Mall',
      pincode: '682025',
      latitude: 9.9312,
      longitude: 76.2673,
      userId: customerUser.id,
    },
    {
      name: 'Priya Nair',
      phone: '9876543214',
      whatsapp: '9876543214',
      houseName: 'Nair House',
      street: 'Panampilly Nagar',
      landmark: 'Opposite Cafe Coffee Day',
      pincode: '682036',
      latitude: 9.9674,
      longitude: 76.2983,
    },
    {
      name: 'Ravi Pillai',
      phone: '9876543215',
      whatsapp: '9876543215',
      houseName: 'Pillai Nivas',
      street: 'Kakkanad',
      landmark: 'Near Infopark',
      pincode: '682030',
      latitude: 10.0159,
      longitude: 76.3419,
    },
    {
      name: 'Lakshmi Devi',
      phone: '9876543216',
      whatsapp: '9876543216',
      houseName: 'Devi Sadan',
      street: 'Edappally',
      landmark: 'Near Metro Station',
      pincode: '682024',
      latitude: 10.0261,
      longitude: 76.3084,
    },
    {
      name: 'Mohammed Ali',
      phone: '9876543217',
      whatsapp: '9876543217',
      houseName: 'Ali Manzil',
      street: 'Fort Kochi',
      landmark: 'Near Chinese Fishing Nets',
      pincode: '682001',
      latitude: 9.9658,
      longitude: 76.2422,
    },
  ];

  const customerMap: Record<string, string> = {};
  for (const cust of customers) {
    const created = await prisma.customer.upsert({
      where: { phone: cust.phone },
      update: {},
      create: cust,
    });
    customerMap[cust.name] = created.id;
  }

  // ─── Delivery Boys ─────────────────────────────────────────────────────────
  await prisma.deliveryBoy.upsert({
    where: { userId: deliveryUser1.id },
    update: {},
    create: {
      userId: deliveryUser1.id,
      name: 'Rajesh Kumar',
      phone: '9876543211',
      vehicleNumber: 'KL-07-AB-1234',
      licenseNumber: 'KL1234567890',
      status: DeliveryBoyStatus.AVAILABLE,
    },
  });

  await prisma.deliveryBoy.upsert({
    where: { userId: deliveryUser2.id },
    update: {},
    create: {
      userId: deliveryUser2.id,
      name: 'Suresh Nair',
      phone: '9876543212',
      vehicleNumber: 'KL-07-CD-5678',
      licenseNumber: 'KL0987654321',
      status: DeliveryBoyStatus.AVAILABLE,
    },
  });

  // ─── Sample Orders ───────────────────────────────────────────────────────────
  const order1 = await prisma.order.create({
    data: {
      orderNumber: 'ORD-20250626-001',
      customerId: customerMap['Anil Menon'],
      status: OrderStatus.DELIVERED,
      subtotal: 680,
      taxAmount: 34,
      deliveryCharge: 50,
      netAmount: 764,
      deliveryOtp: '1234',
      otpVerified: true,
      deliveredAt: new Date(),
      items: {
        create: [
          {
            productId: productMap['Fresh Ayala'],
            productName: 'Fresh Ayala',
            quantity: 2,
            pricePerKg: 180,
            totalPrice: 360,
          },
          {
            productId: productMap['Mathi (Sardine)'],
            productName: 'Mathi (Sardine)',
            quantity: 2.5,
            pricePerKg: 120,
            totalPrice: 300,
          },
        ],
      },
      payment: {
        create: {
          method: PaymentMethod.UPI,
          status: PaymentStatus.PAID,
          amount: 764,
          receiptNumber: 'RCP-20250626-001',
          paidAt: new Date(),
        },
      },
    },
  });

  await prisma.order.create({
    data: {
      orderNumber: 'ORD-20250626-002',
      customerId: customerMap['Priya Nair'],
      status: OrderStatus.PENDING,
      subtotal: 1000,
      taxAmount: 50,
      deliveryCharge: 50,
      netAmount: 1100,
      items: {
        create: [
          {
            productId: productMap['Karimeen (Pearl Spot)'],
            productName: 'Karimeen (Pearl Spot)',
            quantity: 2,
            pricePerKg: 500,
            totalPrice: 1000,
          },
        ],
      },
      payment: {
        create: {
          method: PaymentMethod.CASH,
          status: PaymentStatus.PENDING,
          amount: 1100,
        },
      },
    },
  });

  // ─── Expenses ────────────────────────────────────────────────────────────────
  await prisma.expense.createMany({
    data: [
      { title: 'Fuel for delivery vehicles', category: 'FUEL', amount: 1500, expenseDate: new Date() },
      { title: 'Ice supply', category: 'SUPPLIES', amount: 800, expenseDate: new Date() },
      { title: 'Shop rent', category: 'RENT', amount: 25000, expenseDate: new Date() },
    ],
  });

  console.log('✅ Seed completed successfully!');
  console.log('');
  console.log('📋 Default Login Credentials:');
  console.log('   Admin:    admin@keralafish.com / Admin@123');
  console.log('   Delivery: rajesh@keralafish.com / Admin@123');
  console.log('   Customer: customer@example.com / Admin@123');
  console.log('');
  console.log(`   Orders created: ${order1.orderNumber} + 1 pending`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
