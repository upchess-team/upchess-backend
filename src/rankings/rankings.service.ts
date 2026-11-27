import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, type EntityManager } from 'typeorm';
import type { RankingsPageDto } from './dto/rankings.dto.js';
import { rankPage, type PlayerScore } from './rank-page.js';

/** 한 판의 결과를 양쪽 선수의 전적으로 환산해 현재 순위를 계산한다. */
@Injectable()
export class RankingsService {
  constructor(@InjectDataSource() private readonly source: DataSource) {}

  async findPage(page: number): Promise<RankingsPageDto> {
    return rankPage(await this.scores(this.source.manager), page);
  }

  async scores(manager: EntityManager) {
    // 상대가 탈퇴해도 이미 둔 경기는 남기고, 무전적 선수도 목록에 포함한다.
    return manager.query<PlayerScore[]>(`
      WITH appearances AS (
        SELECT side.player_id, m.result, side.winning_result, side.losing_result
        FROM matches m
        CROSS JOIN LATERAL (VALUES
          (m.white_player_id, 'A_WIN', 'B_WIN'),
          (m.black_player_id, 'B_WIN', 'A_WIN')
        ) AS side(player_id, winning_result, losing_result)
      ), recent AS (
        SELECT ARRAY(SELECT id FROM rank_snapshots ORDER BY snapshot_date DESC LIMIT 2) AS ids
      )
      SELECT prev.position - latest.position AS "rankChange", p.id AS "playerId", p.name, p.tier_code AS "tierCode",
             t.weight AS "tierWeight",
             (count(*) FILTER (WHERE a.result = a.winning_result))::int AS wins,
             (count(*) FILTER (WHERE a.result = 'DRAW'))::int AS draws,
             (count(*) FILTER (WHERE a.result = a.losing_result))::int AS losses
      FROM players p
      JOIN tiers t ON t.code = p.tier_code
      LEFT JOIN appearances a ON a.player_id = p.id
      CROSS JOIN recent
      LEFT JOIN rank_snapshot_entries latest ON latest.player_id = p.id AND latest.snapshot_id = recent.ids[1]
      LEFT JOIN rank_snapshot_entries prev ON prev.player_id = p.id AND prev.snapshot_id = recent.ids[2]
      WHERE p.deleted_at IS NULL AND p.status = 'active'
      GROUP BY p.id, t.weight, prev.position, latest.position
    `);
  }
}
