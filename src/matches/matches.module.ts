import { AuthModule } from '../auth/auth.module.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Match } from './entities/match.entity.js';
import { MatchesService } from './matches.service.js';
import { MatchesController } from './matches.controller.js';

/** 경기 저장소를 해당 기능의 의존성으로 등록한다. */
@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([Match])],
  controllers: [MatchesController],
  providers: [MatchesService],
})
export class MatchesModule {}
