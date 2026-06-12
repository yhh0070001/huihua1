import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { authenticate } from '../middleware/auth';
import { UserService } from '../services/UserService';
import { STORAGE_CONFIG } from '../config/storage';
import fs from 'fs';

const router = Router();

const avatarStorage = multer.diskStorage({
  destination: (_, __, cb) => {
    if (!fs.existsSync(STORAGE_CONFIG.avatarsDir)) {
      fs.mkdirSync(STORAGE_CONFIG.avatarsDir, { recursive: true });
    }
    cb(null, STORAGE_CONFIG.avatarsDir);
  },
  filename: (_, file, cb) => {
    cb(null, `${uuidv4()}${path.extname(file.originalname)}`);
  },
});
const avatarUpload = multer({ storage: avatarStorage, limits: { fileSize: 5 * 1024 * 1024 } });

router.use(authenticate);

router.get('/profile', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await UserService.getProfile(req.user!.userId);
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

router.put('/profile', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await UserService.updateProfile(req.user!.userId, req.body);
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

router.put('/password', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { oldPassword, newPassword } = req.body;
    await UserService.changePassword(req.user!.userId, oldPassword, newPassword);
    res.json({ success: true, message: '密码修改成功' });
  } catch (e) { next(e); }
});

router.post('/avatar', avatarUpload.single('avatar'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) throw new Error('No file uploaded');
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    await UserService.updateAvatar(req.user!.userId, avatarUrl);
    res.json({ success: true, data: { avatarUrl } });
  } catch (e) { next(e); }
});

router.get('/storage', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await UserService.getStorageInfo(req.user!.userId);
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

export default router;
