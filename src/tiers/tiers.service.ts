import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Player } from '../players/entities/player.entity.js';
import { Tier } from './entities/tier.entity.js';
import { TierHistory } from './entities/tier-history.entity.js';
import type { ChangeTierDto } from './schemas/change-tier.schema.js';

/** 수동 티어 변경과 이력 저장을 같은 트랜잭션에서 처리한다. */
@Injectable()
export class TiersService {
  constructor(private readonly source: DataSource) {}

  list() {
    return this.source
      .getRepository(Tier)
      .find({ order: { weight: 'ASC', code: 'ASC' } });
  }

  history(playerId: string) {
    return this.source
      .getRepository(TierHistory)
      .find({ where: { playerId }, order: { createdAt: 'DESC', id: 'DESC' } });
  }

  change(
    playerId: string,
    { toTier, reason }: ChangeTierDto,
    changedBy: string,
  ) {
    return this.source.transaction(async (manager) => {
      const players = manager.getRepository(Player);
      // 잠금 뒤 현재 티어를 읽어 동시에 들어온 변경도 실제 출발 단계를 기준으로 검증한다.
      const player = await players.findOne({
        where: { id: playerId, status: 'active' },
        lock: { mode: 'pessimistic_write' },
      });
      if (!player) throw new NotFoundException('활성 선수가 없습니다.');
      const tiers = manager.getRepository(Tier);
      const from = await tiers.findOneByOrFail({ code: player.tierCode });
      const to = await tiers.findOneBy({ code: toTier });
      if (!to) throw new NotFoundException('목표 티어가 없습니다.');
      if (Math.abs(from.weight - to.weight) !== 1)
        throw new ConflictException(
          '인접한 티어로 한 단계씩 변경할 수 있습니다.',
        );
      await players.update(playerId, { tierCode: toTier });
      return manager.getRepository(TierHistory).save({
        playerId,
        fromTier: from.code,
        toTier,
        reason,
        changedBy,
        matchId: null,
      });
    });
  }
}
