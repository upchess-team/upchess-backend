import {
  Column,
  Entity,
  Unique,
  ForeignKey,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Player } from '../../players/entities/player.entity.js';
import { User } from '../../users/entities/user.entity.js';

/** 일반 경기와 승급전이 동일한 전적 테이블을 사용하도록 구분한다. */
export enum MatchKind {
  Normal = 'normal',
  Promotion = 'promotion',
}

/** 두 선수의 전적이 같은 경기 결과에서 계산되도록 한 판을 한 행으로 기록한다. */
@Entity('matches')
@Unique('uq_matches_request_id', ['requestId'])
export class Match {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid', { name: 'request_id', nullable: true })
  requestId!: string | null;

  @Column('text', { name: 'initial_result', nullable: true })
  initialResult!: string | null;

  @Column('date', { name: 'played_on' })
  playedOn!: string;

  @Column('uuid', { name: 'white_player_id' })
  @ForeignKey(() => Player, 'id', { name: 'fk_matches_white_player_id' })
  whitePlayerId!: string;

  @Column('uuid', { name: 'black_player_id' })
  @ForeignKey(() => Player, 'id', { name: 'fk_matches_black_player_id' })
  blackPlayerId!: string;

  @Column('text')
  result!: string;

  @Column('enum', {
    name: 'match_type',
    enum: MatchKind,
    enumName: 'match_kind',
  })
  matchType!: MatchKind;

  @Column('uuid', { name: 'recorded_by' })
  @ForeignKey(() => User, 'id', { name: 'fk_matches_recorded_by' })
  recordedBy!: string;
}
