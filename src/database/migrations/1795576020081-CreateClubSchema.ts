import type { MigrationInterface, QueryRunner } from 'typeorm';

/** 기존 티어 데이터를 보존하며 클럽 ERD의 참조 관계를 구성한다. */
export class CreateClubSchema1795576020081 implements MigrationInterface {
  name = 'CreateClubSchema1795576020081';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."match_kind" AS ENUM ('normal', 'promotion')`,
    );
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "email" text NOT NULL,
        "nickname" text NOT NULL,
        "role" text NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT (CURRENT_TIMESTAMP AT TIME ZONE 'UTC'),
        CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"),
        CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "players" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "user_id" uuid,
        "name" text NOT NULL,
        "tier_code" text NOT NULL,
        "status" text NOT NULL,
        "deleted_at" TIMESTAMP,
        CONSTRAINT "UQ_ba3575d2fbe71fab7155366235e" UNIQUE ("user_id"),
        CONSTRAINT "PK_de22b8fdeee0c33ab55ae71da3b" PRIMARY KEY ("id"),
        CONSTRAINT "fk_players_user_id" FOREIGN KEY ("user_id") REFERENCES "users"("id"),
        CONSTRAINT "fk_players_tier_code" FOREIGN KEY ("tier_code") REFERENCES "tiers"("code")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "matches" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "played_on" date NOT NULL,
        "white_player_id" uuid NOT NULL,
        "black_player_id" uuid NOT NULL,
        "result" text NOT NULL,
        "match_type" "public"."match_kind" NOT NULL,
        "recorded_by" uuid NOT NULL,
        CONSTRAINT "PK_8a22c7b2e0828988d51256117f4" PRIMARY KEY ("id"),
        CONSTRAINT "fk_matches_white_player_id" FOREIGN KEY ("white_player_id") REFERENCES "players"("id"),
        CONSTRAINT "fk_matches_black_player_id" FOREIGN KEY ("black_player_id") REFERENCES "players"("id"),
        CONSTRAINT "fk_matches_recorded_by" FOREIGN KEY ("recorded_by") REFERENCES "users"("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "promotion_matches" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "tier_code" text NOT NULL,
        "player_a_id" uuid NOT NULL,
        "player_b_id" uuid NOT NULL,
        "status" text NOT NULL,
        "match_id" uuid,
        "drawn_at" TIMESTAMP NOT NULL DEFAULT (CURRENT_TIMESTAMP AT TIME ZONE 'UTC'),
        CONSTRAINT "UQ_c70d4935f5ddadecfeb3625f178" UNIQUE ("match_id"),
        CONSTRAINT "PK_7cc40d6d1b4ee6df89ff4540eb1" PRIMARY KEY ("id"),
        CONSTRAINT "fk_promotion_matches_tier_code" FOREIGN KEY ("tier_code") REFERENCES "tiers"("code"),
        CONSTRAINT "fk_promotion_matches_player_a_id" FOREIGN KEY ("player_a_id") REFERENCES "players"("id"),
        CONSTRAINT "fk_promotion_matches_player_b_id" FOREIGN KEY ("player_b_id") REFERENCES "players"("id"),
        CONSTRAINT "fk_promotion_matches_match_id" FOREIGN KEY ("match_id") REFERENCES "matches"("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "rank_snapshots" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "snapshot_date" date NOT NULL,
        "created_by" uuid NOT NULL,
        CONSTRAINT "UQ_f970ad9dea56d62564871bba544" UNIQUE ("snapshot_date"),
        CONSTRAINT "PK_4a278e3d0104f764107ff5a68cc" PRIMARY KEY ("id"),
        CONSTRAINT "fk_rank_snapshots_created_by" FOREIGN KEY ("created_by") REFERENCES "users"("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "rank_snapshot_entries" (
        "snapshot_id" uuid NOT NULL,
        "player_id" uuid NOT NULL,
        "position" integer NOT NULL,
        CONSTRAINT "PK_d430ad113c663c91fa0cbbe82fe" PRIMARY KEY ("snapshot_id",
        "player_id"),
        CONSTRAINT "fk_rank_snapshot_entries_snapshot_id" FOREIGN KEY ("snapshot_id") REFERENCES "rank_snapshots"("id"),
        CONSTRAINT "fk_rank_snapshot_entries_player_id" FOREIGN KEY ("player_id") REFERENCES "players"("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "tier_histories" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "player_id" uuid NOT NULL,
        "from_tier" text NOT NULL,
        "to_tier" text NOT NULL,
        "reason" text NOT NULL,
        "match_id" uuid,
        "changed_by" uuid NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT (CURRENT_TIMESTAMP AT TIME ZONE 'UTC'),
        CONSTRAINT "PK_63e9ed4a7cbc51091263f077db5" PRIMARY KEY ("id"),
        CONSTRAINT "fk_tier_histories_player_id" FOREIGN KEY ("player_id") REFERENCES "players"("id"),
        CONSTRAINT "fk_tier_histories_from_tier" FOREIGN KEY ("from_tier") REFERENCES "tiers"("code"),
        CONSTRAINT "fk_tier_histories_to_tier" FOREIGN KEY ("to_tier") REFERENCES "tiers"("code"),
        CONSTRAINT "fk_tier_histories_match_id" FOREIGN KEY ("match_id") REFERENCES "matches"("id"),
        CONSTRAINT "fk_tier_histories_changed_by" FOREIGN KEY ("changed_by") REFERENCES "users"("id")
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    // 참조하는 테이블부터 제거해 기존 티어와 다른 테이블의 제약을 보존한다.
    await queryRunner.query('DROP TABLE "tier_histories"');
    await queryRunner.query('DROP TABLE "rank_snapshot_entries"');
    await queryRunner.query('DROP TABLE "rank_snapshots"');
    await queryRunner.query('DROP TABLE "promotion_matches"');
    await queryRunner.query('DROP TABLE "matches"');
    await queryRunner.query('DROP TABLE "players"');
    await queryRunner.query('DROP TABLE "users"');
    await queryRunner.query('DROP TYPE "public"."match_kind"');
  }
}
