import { AppDataSource } from '../config/database';
import { User } from '../entity/User';
import { AppError } from '../middleware/errorHandler';
import { hashPassword, generateRandomCode } from '../utils/hash';

const userRepo = () => AppDataSource.getRepository(User);

export class AdminService {
  static async getUsers(page = 1, limit = 20, keyword?: string, role?: string) {
    const query = userRepo().createQueryBuilder('u');
    if (keyword) {
      query.where('u.username LIKE :kw OR u.email LIKE :kw', { kw: `%${keyword}%` });
    }
    if (role) query.andWhere('u.role = :role', { role });

    const [users, total] = await query
      .orderBy('u.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      list: users.map((u) => ({
        id: u.id, username: u.username, email: u.email,
        role: u.role, status: u.status,
        storageLimit: Number(u.storageLimit),
        storageUsed: Number(u.storageUsed),
        emailVerified: u.emailVerified,
        createdAt: u.createdAt,
      })),
      total,
      page,
      limit,
    };
  }

  static async updateUserStatus(userId: number, status: 'active' | 'banned') {
    const user = await userRepo().findOne({ where: { id: userId } });
    if (!user) throw new AppError('用户不存在', 404);
    user.status = status;
    await userRepo().save(user);
  }

  static async updateUserQuota(userId: number, storageLimit: number) {
    await userRepo().update(userId, { storageLimit });
  }

  static async resetUserPassword(userId: number) {
    const user = await userRepo().findOne({ where: { id: userId } });
    if (!user) throw new AppError('用户不存在', 404);
    const newPassword = generateRandomCode(8);
    user.passwordHash = await hashPassword(newPassword);
    await userRepo().save(user);
    return { newPassword };
  }

  static async getStats() {
    const totalUsers = await userRepo().count();
    const activeUsers = await userRepo().count({ where: { status: 'active' } });

    const storageResult = await userRepo()
      .createQueryBuilder('u')
      .select('SUM(CAST(u.storage_used AS BIGINT))', 'total')
      .getRawOne();

    return {
      totalUsers,
      activeUsers,
      totalStorageUsed: Number(storageResult?.total || 0),
    };
  }
}
