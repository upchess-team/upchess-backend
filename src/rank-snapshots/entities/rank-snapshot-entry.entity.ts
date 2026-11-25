import { Column, Entity, ForeignKey, PrimaryColumn } from 'typeorm';
import { Player } from '../../players/entities/player.entity.js';
import { RankSnapshot } from './rank-snapshot.entity.js';

/** 순위 확정 시점마다 선수별 순위를 한 건만 기록한다. */
@Entity('rank_snapshot_entries')
export class RankSnapshotEntry {
  @PrimaryColumn('uuid', { name: 'snapshot_id' })
  @ForeignKey(() => RankSnapshot, 'id', {
    name: 'fk_rank_snapshot_entries_snapshot_id',
  })
  snapshotId!: string;

  @PrimaryColumn('uuid', { name: 'player_id' })
  @ForeignKey(() => Player, 'id', {
    name: 'fk_rank_snapshot_entries_player_id',
  })
  playerId!: string;

  @Column('integer')
  position!: number;
}
