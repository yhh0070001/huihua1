import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  ManyToOne, JoinColumn,
} from 'typeorm';
import { User } from './User';

@Entity('operation_logs')
export class OperationLog {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'user_id' })
  userId!: number;

  @Column({ length: 50 })
  action!: string;

  @Column({ name: 'target_type', length: 50, nullable: true })
  targetType?: string;

  @Column({ name: 'target_id', nullable: true })
  targetId?: number;

  @Column({ type: 'nvarchar', length: 'max', nullable: true })
  detail?: string;

  @Column({ name: 'ip_address', length: 45, nullable: true })
  ipAddress?: string;

  @Column({ name: 'user_agent', length: 500, nullable: true })
  userAgent?: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime2' })
  createdAt!: Date;

  @ManyToOne(() => User, (user) => user.operationLogs)
  @JoinColumn({ name: 'user_id' })
  user!: User;
}
