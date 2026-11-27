import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { RankingsService } from '../rankings/rankings.service.js';
import { sortScores } from '../rankings/rank-page.js';
import { RankSnapshot } from './entities/rank-snapshot.entity.js';
import { RankSnapshotEntry } from './entities/rank-snapshot-entry.entity.js';
import type { SnapshotDetail } from './schemas/snapshot.schema.js';

/** 한국 날짜별 확정 순위와 선수별 기록을 원자적으로 보존한다. */
@Injectable()
export class RankSnapshotsService {
  constructor(
    private readonly source: DataSource,
    private readonly rankings: RankingsService,
  ) {}

  list() {
    return this.source.getRepository(RankSnapshot).find({
      select: { id: true, snapshotDate: true },
      order: { snapshotDate: 'DESC' },
    });
  }

  async detail(id: string): Promise<SnapshotDetail> {
    const snapshot = await this.source
      .getRepository(RankSnapshot)
      .findOne({ where: { id }, select: { id: true, snapshotDate: true } });
    if (!snapshot) throw new NotFoundException('확정 순위가 없습니다.');
    const entries = await this.source.getRepository(RankSnapshotEntry).find({
      where: { snapshotId: id },
      select: { playerId: true, position: true },
      order: { position: 'ASC' },
    });
    return { ...snapshot, entries };
  }

  confirm(createdBy: string) {
    return this.source.transaction(async (manager) => {
      // 날짜 판정과 중복 확인을 DB에서 함께 처리해 동시 요청도 하루 한 번만 허용한다.
      const [snapshot] = await manager.query<
        { id: string; snapshotDate: string }[]
      >(
        `
        INSERT INTO rank_snapshots (snapshot_date, created_by)
        VALUES ((CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Seoul')::date, $1)
        ON CONFLICT (snapshot_date) DO NOTHING RETURNING id, snapshot_date::text AS "snapshotDate"
      `,
        [createdBy],
      );
      if (!snapshot)
        throw new ConflictException('오늘의 순위는 이미 확정되었습니다.');
      const scores = sortScores(await this.rankings.scores(manager));
      // 배열 매개변수를 사용해 참가자 수에 관계없이 한 번에 순번을 기록한다.
      await manager.query(
        `INSERT INTO rank_snapshot_entries (snapshot_id, player_id, position)
        SELECT $1, player_id, position FROM unnest($2::uuid[]) WITH ORDINALITY AS ranked(player_id, position)`,
        [snapshot.id, scores.map((player) => player.playerId)],
      );
      return snapshot;
    });
  }
}
