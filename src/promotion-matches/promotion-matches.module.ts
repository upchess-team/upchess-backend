import { AuthModule } from '../auth/auth.module.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PromotionMatch } from './entities/promotion-match.entity.js';
import { PromotionMatchesService } from './promotion-matches.service.js';
import { PromotionMatchesController } from './promotion-matches.controller.js';

/** 승급전 추첨 저장소를 해당 기능의 의존성으로 등록한다. */
@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([PromotionMatch])],
  controllers: [PromotionMatchesController],
  providers: [PromotionMatchesService],
})
export class PromotionMatchesModule {}
