import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate, authorize } from '../middleware/auth';
import * as customerController from '../controllers/customer.controller';

const router = Router();

router.use(authenticate);
router.use(authorize(Role.ADMIN));

router.get('/search', customerController.searchCustomers);
router.get('/', customerController.getCustomers);
router.get('/:id/orders', customerController.getCustomerOrders);
router.get('/:id', customerController.getCustomer);
router.post('/', customerController.createCustomer);
router.put('/:id', customerController.updateCustomer);
router.delete('/:id', customerController.deleteCustomer);

export default router;
