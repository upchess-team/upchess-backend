import { Column, Entity, ForeignKey, PrimaryGeneratedColumn } from 'typeorm';
import { Match } from '../../matches/entities/match.entity.js';
import { Player } from '../../players/entities/player.entity.js';
import { Tier } from '../../tiers/entities/tier.entity.js';

/** 추첨한 대진을 경기 전부터 보존하고 대국 후 실제 기록을 연결한다. */
@Entity('promotion_matches')
export class PromotionMatch {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('text', { name: 'tier_code' })
  @ForeignKey(() => Tier, 'code', { name: 'fk_promotion_matches_tier_code' })
  tierCode!: string;

  @Column('uuid', { name: 'player_a_id' })
  @ForeignKey(() => Player, 'id', { name: 'fk_promotion_matches_player_a_id' })
  playerAId!: string;

  @Column('uuid', { name: 'player_b_id' })
  @ForeignKey(() => Player, 'id', { name: 'fk_promotion_matches_player_b_id' })
  playerBId!: string;

  @Column('text')
  status!: string;

  @Column('uuid', { name: 'match_id', nullable: true, unique: true })
  @ForeignKey(() => Match, 'id', { name: 'fk_promotion_matches_match_id' })
  matchId!: string | null;

  @Column('timestamp', {
    name: 'drawn_at',
    default: () => "(CURRENT_TIMESTAMP AT TIME ZONE 'UTC')",
  })
  drawnAt!: Date;
}
