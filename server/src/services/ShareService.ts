import { AppDataSource } from '../config/database';
import { Share } from '../entity/Share';
import { File as FileEntity } from '../entity/File';
import { AppError } from '../middleware/errorHandler';
import { generateRandomCode } from '../utils/hash';
import { v4 as uuidv4 } from 'uuid';

const shareRepo = () => AppDataSource.getRepository(Share);
const fileRepo = () => AppDataSource.getRepository(FileEntity);

export class ShareService {
  static async createShare(
    userId: number,
    fileId: number,
    options: {
      withExtractCode: boolean;
      permission: 'view' | 'download';
      expireDays?: number;
    },
  ) {
    const file = await fileRepo().findOne({ where: { id: fileId, userId, isDeleted: false } });
    if (!file) throw new AppError('文件不存在', 404);

    const shareCode = uuidv4().replace(/-/g, '').substring(0, 16);
    const extractCode = options.withExtractCode ? generateRandomCode(4) : undefined;

    let expireAt: Date | undefined;
    if (options.expireDays) {
      expireAt = new Date();
      expireAt.setDate(expireAt.getDate() + options.expireDays);
    }

    const share = shareRepo().create({
      userId,
      fileId,
      shareCode,
      extractCode,
      permission: options.permission,
      expireAt,
    });
    await shareRepo().save(share);

    return { shareCode, extractCode, expireAt };
  }

  static async getMyShares(userId: number) {
    return shareRepo().find({
      where: { userId, status: 'active' },
      relations: ['file'],
      order: { createdAt: 'DESC' },
    });
  }

  static async cancelShare(userId: number, shareId: number) {
    const share = await shareRepo().findOne({ where: { id: shareId, userId } });
    if (!share) throw new AppError('分享不存在', 404);
    share.status = 'cancelled';
    await shareRepo().save(share);
  }

  static async accessShare(shareCode: string) {
    const share = await shareRepo().findOne({
      where: { shareCode, status: 'active' },
      relations: ['file', 'user'],
    });
    if (!share) throw new AppError('分享不存在或已失效', 404);

    if (share.expireAt && share.expireAt < new Date()) {
      share.status = 'expired';
      await shareRepo().save(share);
      throw new AppError('分享链接已过期', 410);
    }

    share.viewCount += 1;
    await shareRepo().save(share);

    return {
      needExtractCode: !!share.extractCode,
      shareInfo: {
        sharer: share.user.nickname || share.user.username,
        fileName: share.file.name,
        expireAt: share.expireAt,
        permission: share.permission,
      },
    };
  }

  static async verifyExtractCode(shareCode: string, extractCode: string) {
    const share = await shareRepo().findOne({
      where: { shareCode, status: 'active' },
      relations: ['file', 'file.fileStore'],
    });
    if (!share) throw new AppError('分享不存在', 404);
    if (share.extractCode !== extractCode) throw new AppError('提取码错误', 400);

    return { file: share.file, permission: share.permission };
  }

  static async getShareForDownload(shareCode: string, fileId: number) {
    const share = await shareRepo().findOne({
      where: { shareCode, status: 'active' },
    });
    if (!share) throw new AppError('分享不存在', 404);
    if (share.permission !== 'download') throw new AppError('该分享不允许下载', 403);

    share.downloadCount += 1;
    await shareRepo().save(share);

    const file = await fileRepo().findOne({
      where: { id: fileId },
      relations: ['fileStore'],
    });
    if (!file || !file.fileStore) throw new AppError('文件不存在', 404);

    return { file, storagePath: file.fileStore.storagePath };
  }
}
