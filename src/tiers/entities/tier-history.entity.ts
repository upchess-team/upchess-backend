import { Column, Entity, ForeignKey, PrimaryGeneratedColumn } from 'typeorm';
import { Match } from '../../matches/entities/match.entity.js';
import { Player } from '../../players/entities/player.entity.js';
import { Tier } from './tier.entity.js';
import { User } from '../../users/entities/user.entity.js';

/** 현재 티어가 바뀐 뒤에도 변경 전후의 티어와 처리자를 추적한다. */
@Entity('tier_histories')
export class TierHistory {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid', { name: 'player_id' })
  @ForeignKey(() => Player, 'id', { name: 'fk_tier_histories_player_id' })
  playerId!: string;

  @Column('text', { name: 'from_tier' })
  @ForeignKey(() => Tier, 'code', { name: 'fk_tier_histories_from_tier' })
  fromTier!: string;

  @Column('text', { name: 'to_tier' })
  @ForeignKey(() => Tier, 'code', { name: 'fk_tier_histories_to_tier' })
  toTier!: string;

  @Column('text')
  reason!: string;

  @Column('uuid', { name: 'match_id', nullable: true })
  @ForeignKey(() => Match, 'id', { name: 'fk_tier_histories_match_id' })
  matchId!: string | null;

  @Column('uuid', { name: 'changed_by' })
  @ForeignKey(() => User, 'id', { name: 'fk_tier_histories_changed_by' })
  changedBy!: string;

  @Column('timestamp', {
    name: 'created_at',
    default: () => "(CURRENT_TIMESTAMP AT TIME ZONE 'UTC')",
  })
  createdAt!: Date;
}
