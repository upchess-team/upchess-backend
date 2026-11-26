import type { MigrationInterface, QueryRunner } from 'typeorm';

/** 회원 삭제와 함께 만료 처리할 브라우저별 로그인 세션을 저장한다. */
export class CreateRefreshSessions1795690000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner) {
    await queryRunner.query(`
      CREATE TABLE refresh_sessions (
        session_hash text PRIMARY KEY,
        token_hash text NOT NULL,
        user_id uuid NOT NULL CONSTRAINT fk_refresh_sessions_user REFERENCES users(id) ON DELETE CASCADE,
        expires_at timestamptz NOT NULL
      )
    `);
    await queryRunner.query(
      'CREATE INDEX idx_refresh_sessions_user_expiry ON refresh_sessions(user_id, expires_at)',
    );
  }

  async down(queryRunner: QueryRunner) {
    await queryRunner.query('DROP TABLE refresh_sessions');
  }
}
