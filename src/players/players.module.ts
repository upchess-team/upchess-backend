import { AuthModule } from '../auth/auth.module.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Player } from './entities/player.entity.js';
import { PlayersService } from './players.service.js';
import { PlayersController } from './players.controller.js';

/** 선수 저장소를 해당 기능의 의존성으로 등록한다. */
@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([Player])],
  controllers: [PlayersController],
  providers: [PlayersService],
})
export class PlayersModule {}
