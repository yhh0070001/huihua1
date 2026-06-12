import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  ManyToOne, JoinColumn,
} from 'typeorm';
import { User } from './User';

@Entity('upload_chunks')
export class UploadChunk {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'upload_id', length: 64 })
  uploadId!: string;

  @Column({ name: 'user_id' })
  userId!: number;

  @Column({ name: 'file_hash', length: 64 })
  fileHash!: string;

  @Column({ name: 'file_name', length: 255 })
  fileName!: string;

  @Column({ name: 'file_size', type: 'bigint' })
  fileSize!: number;

  @Column({ name: 'chunk_index' })
  chunkIndex!: number;

  @Column({ name: 'chunk_hash', length: 64 })
  chunkHash!: string;

  @Column({ name: 'chunk_size' })
  chunkSize!: number;

  @Column({ name: 'total_chunks' })
  totalChunks!: number;

  @Column({ length: 20, default: 'uploading' })
  status!: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime2' })
  createdAt!: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user!: User;
}
