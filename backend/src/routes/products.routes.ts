import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate, authorize } from '../middleware/auth';
import { upload } from '../middleware/upload';
import * as productController from '../controllers/product.controller';

const router = Router();

// Public read for authenticated users
router.get('/search', authenticate, productController.searchProducts);
router.get('/', authenticate, productController.getProducts);
router.get('/:id', authenticate, productController.getProduct);

// Admin only mutations
router.post('/', authenticate, authorize(Role.ADMIN), productController.createProduct);
router.put('/:id', authenticate, authorize(Role.ADMIN), productController.updateProduct);
router.delete('/:id', authenticate, authorize(Role.ADMIN), productController.deleteProduct);
router.post('/:id/image', authenticate, authorize(Role.ADMIN), upload.single('image'), productController.uploadProductImage);
router.delete('/:id/image', authenticate, authorize(Role.ADMIN), productController.deleteProductImage);

export default router;
