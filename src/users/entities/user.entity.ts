import { Check, Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

/** 클럽 회원에게 부여할 수 있는 계정 역할을 제한한다. */
export type UserRole = 'admin' | 'member';

/** 회원 계정을 선수 등록과 독립적으로 식별한다. */
@Entity('users')
@Check('ck_users_role', "role IN ('admin', 'member')")
@Index('uq_users_email_ci', { synchronize: false })
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('text')
  email!: string;

  @Column('text', { nullable: true })
  nickname!: string | null;

  @Column('text', { default: 'member' })
  role!: UserRole;

  @Column('timestamp', {
    name: 'created_at',
    default: () => "(CURRENT_TIMESTAMP AT TIME ZONE 'UTC')",
  })
  createdAt!: Date;
}
