import type { MigrationInterface, QueryRunner } from 'typeorm';

/** 기존 경기와 승급전은 요청 키 없이 유지하고 새 일반 경기의 재전송을 식별한다. */
export class AddMatchRequestId1795750000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner) {
    await queryRunner.query(`
      ALTER TABLE matches
        ADD COLUMN request_id uuid,
        ADD COLUMN initial_result text,
        ADD CONSTRAINT uq_matches_request_id UNIQUE (request_id)
    `);
  }

  async down(queryRunner: QueryRunner) {
    await queryRunner.query(
      'ALTER TABLE matches DROP COLUMN request_id, DROP COLUMN initial_result',
    );
  }
}
