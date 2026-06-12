import { Router, Request, Response, NextFunction } from 'express';
import { authenticate, requireAdmin } from '../middleware/auth';
import { AdminService } from '../services/AdminService';

const router = Router();
router.use(authenticate, requireAdmin);

router.get('/users', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page, limit, keyword, role } = req.query;
    const result = await AdminService.getUsers(
      Number(page) || 1, Number(limit) || 20, keyword as string, role as string,
    );
    res.json({ success: true, data: result });
  } catch (e) { next(e); }
});

router.put('/users/:id/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await AdminService.updateUserStatus(Number(req.params.id), req.body.status);
    res.json({ success: true });
  } catch (e) { next(e); }
});

router.put('/users/:id/quota', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await AdminService.updateUserQuota(Number(req.params.id), req.body.storageLimit);
    res.json({ success: true });
  } catch (e) { next(e); }
});

router.post('/users/:id/reset-password', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await AdminService.resetUserPassword(Number(req.params.id));
    res.json({ success: true, data: result });
  } catch (e) { next(e); }
});

router.get('/stats', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await AdminService.getStats();
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

export default router;
