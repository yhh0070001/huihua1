import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany,
} from 'typeorm';
import { File } from './File';

@Entity('file_stores')
export class FileStore {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'file_hash', length: 64, unique: true })
  fileHash!: string;

  @Column({ name: 'file_size', type: 'bigint' })
  fileSize!: number;

  @Column({ name: 'storage_path', length: 500 })
  storagePath!: string;

  @Column({ name: 'mime_type', length: 100, nullable: true })
  mimeType?: string;

  @Column({ name: 'ref_count', default: 1 })
  refCount!: number;

  @CreateDateColumn({ name: 'created_at', type: 'datetime2' })
  createdAt!: Date;

  @OneToMany(() => File, (file) => file.fileStore)
  files!: File[];
}
