import type { MigrationInterface, QueryRunner } from 'typeorm';

/** 새 DB에서도 선수 등록에 필요한 시작 티어를 참조할 수 있게 한다. */
export class EnsureStartingTier1795730000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner) {
    await queryRunner.query(`
      INSERT INTO tiers (code, weight, tier_group, is_promotion_gate)
      VALUES ('BRONZE_III', 1, 'BRONZE', false)
      ON CONFLICT (code) DO NOTHING
    `);
  }

  async down() {
    // 적용 전부터 존재했거나 선수가 참조 중인 기준 데이터일 수 있어 보존한다.
  }
}
