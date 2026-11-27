import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, type EntityManager } from 'typeorm';
import type { CandidateListDto } from './schemas/list-candidates.schema.js';
import { Tier } from '../tiers/entities/tier.entity.js';
import { Match, MatchKind } from '../matches/entities/match.entity.js';
import { PromotionMatch } from './entities/promotion-match.entity.js';
import type { CompleteDto } from './schemas/complete.schema.js';

const eligiblePlayers = `
      FROM players p JOIN tiers t ON t.code = p.tier_code
      WHERE p.deleted_at IS NULL AND p.status = 'active' AND t.is_promotion_gate
      AND NOT EXISTS (
        SELECT 1 FROM promotion_matches pm
        WHERE pm.status = 'pending' AND p.id IN (pm.player_a_id, pm.player_b_id)
      )`;

/** 승급 대기 티어에 속한 활성 선수만 추첨 대상 목록에 포함한다. */
@Injectable()
export class PromotionMatchesService {
  constructor(private readonly source: DataSource) {}
  async candidates(): Promise<CandidateListDto> {
    const rows = await this.source.query<
      (CandidateListDto[number] & { weight: number })[]
    >(`
      SELECT p.id, p.name, p.tier_code AS "tierCode", t.weight
      ${eligiblePlayers}
    `);
    // DB의 기본 로케일과 관계없이 같은 티어 안에서는 가나다순을 유지한다.
    return rows
      .sort(
        (a, b) =>
          b.weight - a.weight ||
          a.name.localeCompare(b.name, 'ko') ||
          a.id.localeCompare(b.id),
      )
      .map(({ id, name, tierCode }) => ({ id, name, tierCode }));
  }

  list() {
    return this.source
      .getRepository(PromotionMatch)
      .find({ order: { drawnAt: 'DESC', id: 'DESC' } });
  }

  draw(tierCode: string) {
    return this.source.transaction(async (manager) => {
      // 같은 티어의 추첨 순서를 정한 뒤 새 쿼리에서 직전 대진까지 반영한 후보를 읽는다.
      const tier = await manager.getRepository(Tier).findOne({
        where: { code: tierCode, isPromotionGate: true },
        lock: { mode: 'pessimistic_write' },
      });
      if (!tier) throw new NotFoundException('승급 대기 티어가 아닙니다.');
      const [first, second, third] = await manager.query<{ id: string }[]>(
        `
        SELECT p.id ${eligiblePlayers} AND p.tier_code = $1
        ORDER BY random() LIMIT 3 FOR SHARE OF p
      `,
        [tierCode],
      );
      if (!first || !second || !third)
        throw new ConflictException(
          '추첨 가능한 같은 티어 선수가 3명 이상이어야 합니다.',
        );
      return manager.getRepository(PromotionMatch).save({
        tierCode,
        playerAId: first.id,
        playerBId: second.id,
        status: 'pending',
        matchId: null,
      });
    });
  }

  private async pending(manager: EntityManager, id: string) {
    // 결과 입력과 취소가 경합해도 잠금을 먼저 얻은 한 요청만 대진을 마감한다.
    const pairing = await manager
      .getRepository(PromotionMatch)
      .findOne({ where: { id }, lock: { mode: 'pessimistic_write' } });
    if (!pairing) throw new NotFoundException('대진이 없습니다.');
    if (pairing.status !== 'pending')
      throw new ConflictException('이미 종료된 대진입니다.');
    return pairing;
  }

  complete(id: string, input: CompleteDto, recordedBy: string) {
    return this.source.transaction(async (manager) => {
      const pairing = await this.pending(manager, id);
      const whitePlayerId = input.whitePlayerId.toLowerCase();
      if (
        whitePlayerId !== pairing.playerAId &&
        whitePlayerId !== pairing.playerBId
      )
        throw new BadRequestException(
          '백 선수는 추첨된 두 선수 중 한 명이어야 합니다.',
        );
      const blackPlayerId =
        whitePlayerId === pairing.playerAId
          ? pairing.playerBId
          : pairing.playerAId;
      const match = await manager.getRepository(Match).save({
        ...input,
        whitePlayerId,
        blackPlayerId,
        recordedBy,
        matchType: MatchKind.Promotion,
      });
      pairing.matchId = match.id;
      pairing.status = 'completed';
      return manager.getRepository(PromotionMatch).save(pairing);
    });
  }

  cancel(id: string) {
    return this.source.transaction(async (manager) => {
      const pairing = await this.pending(manager, id);
      pairing.status = 'cancelled';
      return manager.getRepository(PromotionMatch).save(pairing);
    });
  }
}
