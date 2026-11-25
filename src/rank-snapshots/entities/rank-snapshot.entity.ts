import { Column, Entity, ForeignKey, PrimaryGeneratedColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';

/** 같은 한국 날짜에 순위가 두 번 확정되는 것을 막는다. */
@Entity('rank_snapshots')
export class RankSnapshot {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('date', { name: 'snapshot_date', unique: true })
  snapshotDate!: string;

  @Column('uuid', { name: 'created_by' })
  @ForeignKey(() => User, 'id', { name: 'fk_rank_snapshots_created_by' })
  createdBy!: string;
}
