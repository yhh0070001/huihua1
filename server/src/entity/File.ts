import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
  ManyToOne, OneToMany, JoinColumn,
} from 'typeorm';
import { User } from './User';
import { FileStore } from './FileStore';
import { Share } from './Share';

export type FileType = 'folder' | 'file';

@Entity('files')
export class File {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'user_id' })
  userId!: number;

  @Column({ name: 'parent_id', nullable: true })
  parentId?: number;

  @Column({ name: 'file_store_id', nullable: true })
  fileStoreId?: number;

  @Column({ length: 255 })
  name!: string;

  @Column({ length: 10 })
  type!: FileType;

  @Column({ length: 20, nullable: true })
  extension?: string;

  @Column({ type: 'bigint', default: 0 })
  size!: number;

  @Column({ name: 'is_deleted', type: 'bit', default: false })
  isDeleted!: boolean;

  @Column({ name: 'deleted_at', type: 'datetime2', nullable: true })
  deletedAt?: Date;

  @CreateDateColumn({ name: 'created_at', type: 'datetime2' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime2' })
  updatedAt!: Date;

  @ManyToOne(() => User, (user) => user.files)
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @ManyToOne(() => File, (file) => file.children, { nullable: true })
  @JoinColumn({ name: 'parent_id' })
  parent?: File;

  @OneToMany(() => File, (file) => file.parent)
  children!: File[];

  @ManyToOne(() => FileStore, (store) => store.files, { nullable: true })
  @JoinColumn({ name: 'file_store_id' })
  fileStore?: FileStore;

  @OneToMany(() => Share, (share) => share.file)
  shares!: Share[];
}
