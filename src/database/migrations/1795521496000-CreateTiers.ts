import type { MigrationInterface, QueryRunner } from 'typeorm';

/** 다른 업무 테이블에서 참조할 티어 코드를 기본 키로 둔다. */
export class CreateTiers1795521496000 implements MigrationInterface {
  name = 'CreateTiers1795521496000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
          CREATE TABLE "tiers" (
            "code" text NOT NULL,
            "weight" integer NOT NULL,
            "tier_group" text NOT NULL,
            "is_promotion_gate" boolean NOT NULL,
            CONSTRAINT "PK_65ab85afd05361027fca4150bba" PRIMARY KEY ("code")
          )
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "tiers"`);
  }
}
