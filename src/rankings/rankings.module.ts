import { Module } from '@nestjs/common';
import { RankingsService } from './rankings.service.js';
import { RankingsController } from './rankings.controller.js';

/** 클럽 랭킹의 조회와 정렬을 한 기능으로 등록한다. */
@Module({
  controllers: [RankingsController],
  providers: [RankingsService],
})
export class RankingsModule {}
