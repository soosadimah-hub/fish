import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate, authorize } from '../middleware/auth';
import * as orderController from '../controllers/order.controller';

const router = Router();

router.use(authenticate);

router.get('/billing-settings', orderController.getBillingSettings);
router.post('/preview-bill', orderController.previewBill);

router.get('/', authorize(Role.ADMIN, Role.DELIVERY_BOY), orderController.getOrders);
router.get('/:id/invoice', orderController.downloadInvoice);
router.get('/:id', orderController.getOrder);
router.post('/', authorize(Role.ADMIN, Role.CUSTOMER), orderController.createOrder);
router.patch('/:id/status', authorize(Role.ADMIN, Role.DELIVERY_BOY), orderController.updateOrderStatus);
router.delete('/:id', authorize(Role.ADMIN), orderController.cancelOrder);

export default router;
