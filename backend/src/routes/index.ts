import { Router } from 'express';
import authRoutes from './auth.routes';
import customerRoutes from './customers.routes';
import productRoutes from './products.routes';
import categoryRoutes from './categories.routes';
import orderRoutes from './orders.routes';
import paymentRoutes from './payments.routes';
import deliveryRoutes from './delivery.routes';
import dashboardRoutes from './dashboard.routes';
import settingsRoutes from './settings.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'Kerala Fish Delivery API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/customers', customerRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/orders', orderRoutes);
router.use('/payments', paymentRoutes);
router.use('/delivery-boys', deliveryRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/settings', settingsRoutes);
router.use('/notifications', settingsRoutes);

export default router;
