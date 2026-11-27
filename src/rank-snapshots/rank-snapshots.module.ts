import { RankingsModule } from '../rankings/rankings.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RankSnapshot } from './entities/rank-snapshot.entity.js';
import { RankSnapshotEntry } from './entities/rank-snapshot-entry.entity.js';
import { RankSnapshotsService } from './rank-snapshots.service.js';
import { RankSnapshotsController } from './rank-snapshots.controller.js';

/** 순위 스냅샷 저장소를 해당 기능의 의존성으로 등록한다. */
@Module({
  imports: [
    AuthModule,
    RankingsModule,
    TypeOrmModule.forFeature([RankSnapshot, RankSnapshotEntry]),
  ],
  controllers: [RankSnapshotsController],
  providers: [RankSnapshotsService],
})
export class RankSnapshotsModule {}
