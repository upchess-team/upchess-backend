import type { MatchListDto } from './schemas/list-matches.schema.js';
import type { UpdateResultDto } from './schemas/update-result.schema.js';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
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

  async list(page: number): Promise<MatchListDto> {
    const size = 10;
    // 삭제된 선수와 둔 경기도 보존하되 목록에서는 탈퇴자의 이름을 숨긴다.
    const rows = await this.source.query<MatchListDto['items']>(
      `
      SELECT m.id, m.played_on::text AS "playedOn", m.result, m.match_type AS "matchType",
             w.id AS "whitePlayerId", CASE WHEN w.deleted_at IS NULL THEN w.name ELSE '삭제된 선수' END AS "whiteName",
             b.id AS "blackPlayerId", CASE WHEN b.deleted_at IS NULL THEN b.name ELSE '삭제된 선수' END AS "blackName"
      FROM matches m
      JOIN players w ON w.id = m.white_player_id
      JOIN players b ON b.id = m.black_player_id
      ORDER BY m.played_on DESC, m.id DESC
      LIMIT $1 OFFSET $2
    `,
      [size + 1, (page - 1) * size],
    );
    return { items: rows.slice(0, size), hasMore: rows.length > size };
  }

  async updateResult(id: string, input: UpdateResultDto): Promise<void> {
    // 승급전 처리와 충돌하지 않도록 일반 경기 한 행의 결과만 변경한다.
    const updated = await this.source
      .getRepository(Match)
      .update({ id, matchType: MatchKind.Normal }, { result: input.result });
    if (!updated.affected)
      throw new NotFoundException('정정할 일반 경기를 찾을 수 없습니다.');
  }

  async record(
    input: RecordMatchDto,
    recordedBy: string,
  ): Promise<RecordedMatchDto> {
    return this.source.transaction(async (manager) => {
      const requestId = input.requestId.toLowerCase();
      const matches = manager.getRepository(Match);
      const match = {
        whitePlayerId: input.whitePlayerId.toLowerCase(),
        blackPlayerId: input.blackPlayerId.toLowerCase(),
        playedOn: input.playedOn,
        result: input.result,
        recordedBy: recordedBy.toLowerCase(),
        matchType: MatchKind.Normal as const,
      };
      // 같은 키의 트랜잭션이 끝난 뒤 조회해야 동시 재전송도 최초 저장을 확인한다.
      await manager.query(
        'SELECT pg_advisory_xact_lock(hashtextextended($1, 0))',
        [requestId],
      );
      const saved = await matches.findOneBy({ requestId });
      if (saved) {
        // 결과 정정과 선수 탈퇴 이후에도 최초 입력을 기준으로 재전송을 판별한다.
        if (
          saved.initialResult !== match.result ||
          saved.playedOn !== match.playedOn ||
          saved.whitePlayerId !== match.whitePlayerId ||
          saved.blackPlayerId !== match.blackPlayerId ||
          saved.recordedBy !== match.recordedBy
        )
          throw new ConflictException(
            '해당 requestId는 다른 경기 입력에 사용되었습니다.',
          );
        return { id: saved.id, ...match };
      }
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
      const { id } = await matches.save({
        ...match,
        requestId,
        initialResult: match.result,
      });
      return { id, ...match };
    });
  }
}
