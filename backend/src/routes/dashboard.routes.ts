import { Router } from 'express';

const router = Router();

// Module 8: Dashboard & Reports
// GET    /api/dashboard/stats
// GET    /api/reports/sales
// GET    /api/reports/inventory
// GET    /api/reports/profit
// GET    /api/reports/expenses
// GET    /api/reports/export/pdf
// GET    /api/reports/export/excel

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'Dashboard module ready for implementation' });
});

export default router;
