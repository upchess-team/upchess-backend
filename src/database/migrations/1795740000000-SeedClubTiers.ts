import type { MigrationInterface, QueryRunner } from 'typeorm';

/** 단일 클럽의 16단계 티어와 승급 대기 티어를 준비한다. */
export class SeedClubTiers1795740000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner) {
    await queryRunner.query(`
      INSERT INTO tiers (code, weight, tier_group, is_promotion_gate)
      SELECT grp || '_' || step, ((group_no - 1) * 3 + step_no)::integer,
             grp, grp <> 'BRONZE' AND step = 'I'
      FROM unnest(ARRAY['BRONZE','SILVER','GOLD','PLATINUM','DIAMOND']) WITH ORDINALITY AS groups(grp, group_no)
      CROSS JOIN unnest(ARRAY['III','II','I']) WITH ORDINALITY AS steps(step, step_no)
      UNION ALL SELECT 'MASTER', 16, 'MASTER', false
      ON CONFLICT (code) DO NOTHING
    `);
  }

  async down() {
    // 기존 운영 데이터와 선수·이력이 참조하는 티어 코드를 보존한다.
  }
}
