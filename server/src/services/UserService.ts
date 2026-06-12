import { AppDataSource } from '../config/database';
import { User } from '../entity/User';
import { hashPassword, comparePassword } from '../utils/hash';
import { AppError } from '../middleware/errorHandler';
import { AuthService } from './AuthService';

const userRepo = () => AppDataSource.getRepository(User);

export class UserService {
  static async getProfile(userId: number) {
    const user = await userRepo().findOne({ where: { id: userId } });
    if (!user) throw new AppError('用户不存在', 404);
    return AuthService.sanitizeUser(user);
  }

  static async updateProfile(userId: number, data: { nickname?: string; email?: string }) {
    const user = await userRepo().findOne({ where: { id: userId } });
    if (!user) throw new AppError('用户不存在', 404);

    if (data.email && data.email !== user.email) {
      const existing = await userRepo().findOne({ where: { email: data.email } });
      if (existing) throw new AppError('邮箱已被使用', 409);
      user.email = data.email;
    }
    if (data.nickname !== undefined) user.nickname = data.nickname;

    await userRepo().save(user);
    return AuthService.sanitizeUser(user);
  }

  static async changePassword(userId: number, oldPassword: string, newPassword: string) {
    const user = await userRepo().findOne({ where: { id: userId } });
    if (!user) throw new AppError('用户不存在', 404);

    const isValid = await comparePassword(oldPassword, user.passwordHash);
    if (!isValid) throw new AppError('旧密码不正确', 400);

    user.passwordHash = await hashPassword(newPassword);
    await userRepo().save(user);
  }

  static async updateAvatar(userId: number, avatarUrl: string) {
    await userRepo().update(userId, { avatarUrl });
  }

  static async getStorageInfo(userId: number) {
    const user = await userRepo().findOne({ where: { id: userId } });
    if (!user) throw new AppError('用户不存在', 404);
    return {
      used: Number(user.storageUsed),
      limit: Number(user.storageLimit),
      percentage: Math.round((Number(user.storageUsed) / Number(user.storageLimit)) * 100),
    };
  }
}
