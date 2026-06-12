import { AppDataSource } from '../config/database';
import { File as FileEntity, FileType } from '../entity/File';
import { FileStore } from '../entity/FileStore';
import { User } from '../entity/User';
import { AppError } from '../middleware/errorHandler';
import path from 'path';

const fileRepo = () => AppDataSource.getRepository(FileEntity);
const storeRepo = () => AppDataSource.getRepository(FileStore);
const userRepo = () => AppDataSource.getRepository(User);

export class FileService {
  static async getFiles(
    userId: number,
    parentId: number | null,
    sort = 'name',
    order: 'ASC' | 'DESC' = 'ASC',
    keyword?: string,
    type?: string,
  ) {
    const query = fileRepo()
      .createQueryBuilder('f')
      .where('f.userId = :userId', { userId })
      .andWhere('f.isDeleted = 0');

    if (keyword) {
      query.andWhere('f.name LIKE :keyword', { keyword: `%${keyword}%` });
    } else {
      query.andWhere(parentId ? 'f.parentId = :parentId' : 'f.parentId IS NULL', { parentId });
    }

    if (type && type !== 'all') {
      const extMap: Record<string, string[]> = {
        image: ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'],
        video: ['.mp4', '.webm', '.avi', '.mov', '.mkv'],
        audio: ['.mp3', '.wav', '.ogg', '.flac', '.aac'],
        document: ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.txt', '.md'],
      };
      const exts = extMap[type];
      if (exts) {
        query.andWhere('f.extension IN (:...exts)', { exts });
      }
    }

    const sortMap: Record<string, string> = {
      name: 'f.name',
      size: 'f.size',
      updatedAt: 'f.updatedAt',
      type: 'f.extension',
    };
    query.orderBy('f.type', 'DESC').addOrderBy(sortMap[sort] || 'f.name', order);

    return query.getMany();
  }

  static async createFolder(userId: number, name: string, parentId?: number) {
    await this.checkNameConflict(userId, name, parentId ?? null);

    const folder = fileRepo().create({
      userId,
      parentId,
      name,
      type: 'folder' as FileType,
      size: 0,
    });
    return fileRepo().save(folder);
  }

  static async createFileRecord(
    userId: number,
    fileHash: string,
    fileName: string,
    fileSize: number,
    mimeType: string,
    storagePath: string,
    parentId?: number,
  ) {
    // Check/create file store
    let store = await storeRepo().findOne({ where: { fileHash } });
    if (!store) {
      store = storeRepo().create({
        fileHash,
        fileSize,
        storagePath,
        mimeType,
        refCount: 1,
      });
      await storeRepo().save(store);
    } else {
      store.refCount += 1;
      await storeRepo().save(store);
    }

    const ext = path.extname(fileName).toLowerCase();
    const file = fileRepo().create({
      userId,
      parentId,
      fileStoreId: store.id,
      name: fileName,
      type: 'file' as FileType,
      extension: ext,
      size: fileSize,
    });
    await fileRepo().save(file);

    // Update user storage
    await userRepo()
      .createQueryBuilder()
      .update()
      .set({ storageUsed: () => `storage_used + ${fileSize}` })
      .where('id = :id', { id: userId })
      .execute();

    return file;
  }

  static async renameFile(userId: number, fileId: number, newName: string) {
    const file = await this.getOwnedFile(userId, fileId);
    await this.checkNameConflict(userId, newName, file.parentId ?? null, fileId);
    file.name = newName;
    return fileRepo().save(file);
  }

  static async moveFiles(userId: number, fileIds: number[], targetParentId: number | null) {
    const files = await fileRepo().find({
      where: fileIds.map((id) => ({ id, userId, isDeleted: false })),
    });
    for (const file of files) {
      file.parentId = targetParentId ?? undefined;
    }
    return fileRepo().save(files);
  }

  static async copyFiles(userId: number, fileIds: number[], targetParentId: number | null) {
    const files = await fileRepo().find({
      where: fileIds.map((id) => ({ id, userId, isDeleted: false })),
    });

    const user = await userRepo().findOne({ where: { id: userId } });
    if (!user) throw new AppError('用户不存在', 404);

    const copies: FileEntity[] = [];
    for (const file of files) {
      const copy = fileRepo().create({
        userId,
        parentId: targetParentId ?? undefined,
        fileStoreId: file.fileStoreId,
        name: `${path.basename(file.name, file.extension)}_副本${file.extension}`,
        type: file.type,
        extension: file.extension,
        size: file.size,
      });
      copies.push(copy);

      if (file.fileStoreId) {
        await storeRepo()
          .createQueryBuilder()
          .update()
          .set({ refCount: () => 'ref_count + 1' })
          .where('id = :id', { id: file.fileStoreId })
          .execute();
      }
    }

    const saved = await fileRepo().save(copies);
    const totalSize = files.reduce((sum, f) => sum + Number(f.size), 0);
    await userRepo()
      .createQueryBuilder()
      .update()
      .set({ storageUsed: () => `storage_used + ${totalSize}` })
      .where('id = :id', { id: userId })
      .execute();

    return saved;
  }

  static async deleteFiles(userId: number, fileIds: number[]) {
    const files = await fileRepo().find({
      where: fileIds.map((id) => ({ id, userId, isDeleted: false })),
    });
    const now = new Date();
    for (const file of files) {
      file.isDeleted = true;
      file.deletedAt = now;
    }
    await fileRepo().save(files);
  }

  static async getFileForDownload(userId: number, fileId: number) {
    const file = await fileRepo().findOne({
      where: { id: fileId, userId, isDeleted: false },
      relations: ['fileStore'],
    });
    if (!file || !file.fileStore) throw new AppError('文件不存在', 404);
    return { file, storagePath: file.fileStore.storagePath };
  }

  static async getPreviewInfo(userId: number, fileId: number) {
    const file = await fileRepo().findOne({
      where: { id: fileId, userId, isDeleted: false },
      relations: ['fileStore'],
    });
    if (!file) throw new AppError('文件不存在', 404);

    const imageExts = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    const videoExts = ['.mp4', '.webm'];
    const audioExts = ['.mp3', '.wav', '.ogg'];
    const textExts = ['.txt', '.md', '.js', '.ts', '.json', '.xml', '.html', '.css', '.py'];

    const ext = file.extension?.toLowerCase() || '';
    let previewType = 'unsupported';

    if (imageExts.includes(ext)) previewType = 'image';
    else if (videoExts.includes(ext)) previewType = 'video';
    else if (audioExts.includes(ext)) previewType = 'audio';
    else if (ext === '.pdf') previewType = 'pdf';
    else if (textExts.includes(ext)) previewType = 'text';
    else if (['.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx'].includes(ext)) previewType = 'office';

    return { file, previewType };
  }

  private static async getOwnedFile(userId: number, fileId: number) {
    const file = await fileRepo().findOne({ where: { id: fileId, userId, isDeleted: false } });
    if (!file) throw new AppError('文件不存在', 404);
    return file;
  }

  private static async checkNameConflict(
    userId: number,
    name: string,
    parentId: number | null,
    excludeId?: number,
  ) {
    const query = fileRepo()
      .createQueryBuilder('f')
      .where('f.userId = :userId AND f.name = :name AND f.isDeleted = 0', { userId, name });

    if (parentId) {
      query.andWhere('f.parentId = :parentId', { parentId });
    } else {
      query.andWhere('f.parentId IS NULL');
    }
    if (excludeId) {
      query.andWhere('f.id != :excludeId', { excludeId });
    }

    const existing = await query.getOne();
    if (existing) throw new AppError('同目录下已存在同名文件', 409);
  }
}
