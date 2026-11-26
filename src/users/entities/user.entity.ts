import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

/** 회원 계정을 선수 등록과 독립적으로 식별한다. */
@Entity('users')
@Index('uq_users_email_ci', { synchronize: false })
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('text')
  email!: string;

  @Column('text', { nullable: true })
  nickname!: string | null;

  @Column('text')
  role!: string;

  @Column('timestamp', {
    name: 'created_at',
    default: () => "(CURRENT_TIMESTAMP AT TIME ZONE 'UTC')",
  })
  createdAt!: Date;
}
