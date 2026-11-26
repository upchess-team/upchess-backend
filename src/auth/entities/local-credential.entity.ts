import { Column, Entity, ForeignKey, PrimaryColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';

/** 같은 회원에게 로컬 로그인 수단을 하나만 연결한다. */
@Entity('local_credentials')
export class LocalCredential {
  @PrimaryColumn('uuid', {
    name: 'user_id',
    primaryKeyConstraintName: 'pk_local_credentials',
  })
  @ForeignKey(() => User, 'id', {
    name: 'fk_local_credentials_user_id',
    onDelete: 'CASCADE',
  })
  userId!: string;

  @Column('text', { name: 'password_hash', select: false })
  passwordHash!: string;
}
