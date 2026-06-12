import { DataSource } from 'typeorm';
import { User } from '../entity/User';
import { File } from '../entity/File';
import { FileStore } from '../entity/FileStore';
import { Share } from '../entity/Share';
import { UploadChunk } from '../entity/UploadChunk';
import { RefreshToken } from '../entity/RefreshToken';
import { OperationLog } from '../entity/OperationLog';

export const AppDataSource = new DataSource({
  type: 'mssql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '1433'),
  username: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'clouddisk',
  entities: [User, File, FileStore, Share, UploadChunk, RefreshToken, OperationLog],
  //synchronize: process.env.NODE_ENV === 'development',
  synchronize:false,
  logging: process.env.NODE_ENV === 'development',
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
});
