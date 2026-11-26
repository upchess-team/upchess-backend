import { Column, Entity, ForeignKey, Index, PrimaryColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';

/** 브라우저별 로그인 세션의 식별자와 갱신 토큰을 해시로만 보관한다. */
@Entity('refresh_sessions')
@Index('idx_refresh_sessions_user_expiry', ['userId', 'expiresAt'])
export class RefreshSession {
  @PrimaryColumn('text', { name: 'session_hash' })
  sessionHash!: string;

  @Column('text', { name: 'token_hash' })
  tokenHash!: string;

  @Column('uuid', { name: 'user_id' })
  @ForeignKey(() => User, 'id', {
    name: 'fk_refresh_sessions_user',
    onDelete: 'CASCADE',
  })
  userId!: string;

  @Column('timestamptz', { name: 'expires_at' })
  expiresAt!: Date;
}
