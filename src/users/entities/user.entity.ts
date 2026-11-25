import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** 회원 계정을 선수 등록과 독립적으로 식별한다. */
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('text', { unique: true })
  email!: string;

  @Column('text')
  nickname!: string;

  @Column('text')
  role!: string;

  @Column('timestamp', {
    name: 'created_at',
    default: () => "(CURRENT_TIMESTAMP AT TIME ZONE 'UTC')",
  })
  createdAt!: Date;
}
