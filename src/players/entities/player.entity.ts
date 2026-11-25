import {
  Column,
  DeleteDateColumn,
  Entity,
  ForeignKey,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Tier } from '../../tiers/entities/tier.entity.js';
import { User } from '../../users/entities/user.entity.js';

/** 회원 가입 전에도 클럽 선수를 등록할 수 있도록 계정 연결을 선택 사항으로 둔다. */
@Entity('players')
export class Player {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid', { name: 'user_id', nullable: true, unique: true })
  @ForeignKey(() => User, 'id', { name: 'fk_players_user_id' })
  userId!: string | null;

  @Column('text')
  name!: string;

  @Column('text', { name: 'tier_code' })
  @ForeignKey(() => Tier, 'code', { name: 'fk_players_tier_code' })
  tierCode!: string;

  @Column('text')
  status!: string;

  @DeleteDateColumn({ type: 'timestamp', name: 'deleted_at', nullable: true })
  deletedAt!: Date | null;
}
