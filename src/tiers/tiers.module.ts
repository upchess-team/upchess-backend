import { AuthModule } from '../auth/auth.module.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tier } from './entities/tier.entity.js';
import { TierHistory } from './entities/tier-history.entity.js';
import { TiersService } from './tiers.service.js';
import { TiersController } from './tiers.controller.js';

/** 티어 요청 처리와 저장소 접근을 같은 기능 모듈에 둔다. */
@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([Tier, TierHistory])],
  controllers: [TiersController],
  providers: [TiersService],
})
export class TiersModule {}
