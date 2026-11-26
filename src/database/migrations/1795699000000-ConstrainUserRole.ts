import type { MigrationInterface, QueryRunner } from 'typeorm';

/** 기존 회원의 역할을 보존하며 허용된 역할과 신규 계정의 기본값을 지정한다. */
export class ConstrainUserRole1795699000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner) {
    await queryRunner.query(`
      ALTER TABLE users
        ADD CONSTRAINT ck_users_role CHECK (role IN ('admin', 'member')),
        ALTER COLUMN role SET DEFAULT 'member'
    `);
  }

  async down(queryRunner: QueryRunner) {
    await queryRunner.query(`
      ALTER TABLE users
        DROP CONSTRAINT ck_users_role,
        ALTER COLUMN role DROP DEFAULT
    `);
  }
}
