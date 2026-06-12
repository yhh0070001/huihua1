import { AppDataSource } from '../config/database';
import { File as FileEntity } from '../entity/File';
import { FileStore } from '../entity/FileStore';
import { User } from '../entity/User';
import fs from 'fs';

const fileRepo = () => AppDataSource.getRepository(FileEntity);
const storeRepo = () => AppDataSource.getRepository(FileStore);
const userRepo = () => AppDataSource.getRepository(User);

export class RecycleService {
  static async getDeletedFiles(userId: number) {
    return fileRepo().find({
      where: { userId, isDeleted: true },
      order: { deletedAt: 'DESC' },
    });
  }

  static async restoreFiles(userId: number, fileIds: number[]) {
    const files = await fileRepo().find({
      where: fileIds.map((id) => ({ id, userId, isDeleted: true })),
    });
    for (const file of files) {
      file.isDeleted = false;
      file.deletedAt = undefined;
    }
    await fileRepo().save(files);
  }

  static async permanentDelete(userId: number, fileIds: number[]) {
    const files = await fileRepo().find({
      where: fileIds.map((id) => ({ id, userId, isDeleted: true })),
      relations: ['fileStore'],
    });

    let freedSize = 0;
    for (const file of files) {
      if (file.fileStore) {
        file.fileStore.refCount -= 1;
        if (file.fileStore.refCount <= 0) {
          try { fs.unlinkSync(file.fileStore.storagePath); } catch {}
          await storeRepo().remove(file.fileStore);
        } else {
          await storeRepo().save(file.fileStore);
        }
      }
      freedSize += Number(file.size);
    }

    await fileRepo().remove(files);

    if (freedSize > 0) {
      await userRepo()
        .createQueryBuilder()
        .update()
        .set({ storageUsed: () => `CASE WHEN storage_used - ${freedSize} < 0 THEN 0 ELSE storage_used - ${freedSize} END` })
        .where('id = :id', { id: userId })
        .execute();
    }
  }

  static async clearAll(userId: number) {
    const files = await fileRepo().find({ where: { userId, isDeleted: true } });
    const fileIds = files.map((f) => f.id);
    if (fileIds.length > 0) await this.permanentDelete(userId, fileIds);
  }

  static async autoCleanExpired(days: number) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    const expiredFiles = await fileRepo()
      .createQueryBuilder('f')
      .where('f.isDeleted = 1 AND f.deletedAt < :cutoff', { cutoff })
      .getMany();

    const grouped = expiredFiles.reduce((acc, f) => {
      (acc[f.userId] = acc[f.userId] || []).push(f.id);
      return acc;
    }, {} as Record<number, number[]>);

    for (const [userId, ids] of Object.entries(grouped)) {
      await this.permanentDelete(Number(userId), ids);
    }

    console.log(`Auto-cleaned ${expiredFiles.length} expired files`);
  }
}
