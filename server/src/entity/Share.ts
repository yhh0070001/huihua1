import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  ManyToOne, JoinColumn,
} from 'typeorm';
import { User } from './User';
import { File } from './File';

export type SharePermission = 'view' | 'download';
export type ShareStatus = 'active' | 'cancelled' | 'expired';

@Entity('shares')
export class Share {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'user_id' })
  userId!: number;

  @Column({ name: 'file_id' })
  fileId!: number;

  @Column({ name: 'share_code', length: 32, unique: true })
  shareCode!: string;

  @Column({ name: 'extract_code', length: 4, nullable: true })
  extractCode?: string;

  @Column({ length: 20, default: 'view' })
  permission!: SharePermission;

  @Column({ name: 'expire_at', type: 'datetime2', nullable: true })
  expireAt?: Date;

  @Column({ name: 'view_count', default: 0 })
  viewCount!: number;

  @Column({ name: 'download_count', default: 0 })
  downloadCount!: number;

  @Column({ length: 20, default: 'active' })
  status!: ShareStatus;

  @CreateDateColumn({ name: 'created_at', type: 'datetime2' })
  createdAt!: Date;

  @ManyToOne(() => User, (user) => user.shares)
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @ManyToOne(() => File, (file) => file.shares)
  @JoinColumn({ name: 'file_id' })
  file!: File;
}
