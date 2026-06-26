import { Router } from 'express';

const router = Router();

// Module 6: Payments
// POST   /api/payments
// GET    /api/payments/:id
// PATCH  /api/payments/:id/mark-paid
// GET    /api/payments/order/:orderId

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'Payments module ready for implementation' });
});

export default router;
