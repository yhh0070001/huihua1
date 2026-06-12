import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany,
} from 'typeorm';
import { File } from './File';
import { Share } from './Share';
import { RefreshToken } from './RefreshToken';
import { OperationLog } from './OperationLog';

export type UserRole = 'user' | 'vip' | 'admin';
export type UserStatus = 'active' | 'locked' | 'banned';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 50, unique: true })
  username!: string;

  @Column({ length: 100, unique: true })
  email!: string;

  @Column({ name: 'password_hash', length: 255 })
  passwordHash!: string;

  @Column({ length: 50, nullable: true })
  nickname?: string;

  @Column({ name: 'avatar_url', length: 500, nullable: true })
  avatarUrl?: string;

  @Column({ length: 20, default: 'user' })
  role!: UserRole;

  @Column({ length: 20, default: 'active' })
  status!: UserStatus;

  @Column({ name: 'storage_limit', type: 'bigint', default: 5368709120 })
  storageLimit!: number;

  @Column({ name: 'storage_used', type: 'bigint', default: 0 })
  storageUsed!: number;

  @Column({ name: 'email_verified', type: 'bit', default: false })
  emailVerified!: boolean;

  @Column({ name: 'login_fail_count', default: 0 })
  loginFailCount!: number;

  @Column({ name: 'lock_until', type: 'datetime2', nullable: true })
  lockUntil?: Date;

  @CreateDateColumn({ name: 'created_at', type: 'datetime2' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime2' })
  updatedAt!: Date;

  @OneToMany(() => File, (file) => file.user)
  files!: File[];

  @OneToMany(() => Share, (share) => share.user)
  shares!: Share[];

  @OneToMany(() => RefreshToken, (token) => token.user)
  refreshTokens!: RefreshToken[];

  @OneToMany(() => OperationLog, (log) => log.user)
  operationLogs!: OperationLog[];
}
