import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, In } from 'typeorm';
import { Player } from '../players/entities/player.entity.js';
import { Match, MatchKind } from './entities/match.entity.js';
import type {
  RecordMatchDto,
  RecordedMatchDto,
} from './schemas/record-match.schema.js';

/** 경기 한 건을 두 선수 랭킹의 공통 전적으로 저장한다. */
@Injectable()
export class MatchesService {
  constructor(private readonly source: DataSource) {}

  async record(
    input: RecordMatchDto,
    recordedBy: string,
  ): Promise<RecordedMatchDto> {
    return this.source.transaction(async (manager) => {
      // 선수 상태 확인과 저장 사이에 탈퇴나 비활성화가 끼어들지 않게 한다.
      const players = await manager.getRepository(Player).find({
        select: { id: true },
        where: {
          id: In([input.whitePlayerId, input.blackPlayerId]),
          status: 'active',
        },
        lock: { mode: 'pessimistic_read' },
      });
      if (players.length !== 2)
        throw new NotFoundException('활성 선수 두 명을 찾을 수 없습니다.');
      const match = {
        ...input,
        recordedBy,
        matchType: MatchKind.Normal as const,
      };
      const { id } = await manager.getRepository(Match).save(match);
      return { id, ...match };
    });
  }
}
