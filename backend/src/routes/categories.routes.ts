import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate, authorize } from '../middleware/auth';
import { upload } from '../middleware/upload';
import * as productController from '../controllers/product.controller';

const router = Router();

router.get('/', authenticate, productController.getCategories);
router.get('/:id', authenticate, productController.getCategory);

router.post('/', authenticate, authorize(Role.ADMIN), productController.createCategory);
router.put('/:id', authenticate, authorize(Role.ADMIN), productController.updateCategory);
router.delete('/:id', authenticate, authorize(Role.ADMIN), productController.deleteCategory);
router.post('/:id/image', authenticate, authorize(Role.ADMIN), upload.single('image'), productController.uploadCategoryImage);

export default router;
