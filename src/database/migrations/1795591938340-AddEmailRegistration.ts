import type { MigrationInterface, QueryRunner } from 'typeorm';

/** 이메일로 계정을 식별하고 닉네임 입력을 가입 이후로 미룬다. */
export class AddEmailRegistration1795591938340 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE users ALTER COLUMN nickname DROP NOT NULL',
    );
    // 기존 이메일의 표기를 보존하면서 대소문자가 다른 중복 가입도 차단한다.
    await queryRunner.query(
      'CREATE UNIQUE INDEX uq_users_email_ci ON users (lower(btrim(email)))',
    );
    await queryRunner.query(
      'ALTER TABLE users DROP CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3"',
    );
    await queryRunner.query(`
      CREATE TABLE local_credentials (
        user_id uuid CONSTRAINT pk_local_credentials PRIMARY KEY,
        password_hash text NOT NULL,
        CONSTRAINT fk_local_credentials_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    // 닉네임을 아직 정하지 않은 회원이 있으면 되돌리기를 먼저 중단한다.
    await queryRunner.query(
      'ALTER TABLE users ALTER COLUMN nickname SET NOT NULL',
    );
    await queryRunner.query(
      'ALTER TABLE users ADD CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE (email)',
    );
    await queryRunner.query('DROP INDEX uq_users_email_ci');
    await queryRunner.query('DROP TABLE local_credentials');
  }
}
