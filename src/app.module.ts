import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { validateEnvironment } from './config/environment.js';
import { createDatabaseOptions } from './database/database-options.js';
import { HealthModule } from './health/health.module.js';
import { TiersModule } from './tiers/tiers.module.js';
import { UsersModule } from './users/users.module.js';
import { PlayersModule } from './players/players.module.js';
import { MatchesModule } from './matches/matches.module.js';
import { PromotionMatchesModule } from './promotion-matches/promotion-matches.module.js';
import { RankSnapshotsModule } from './rank-snapshots/rank-snapshots.module.js';
import { RankingsModule } from './rankings/rankings.module.js';
import { AuthModule } from './auth/auth.module.js';

/** 검증한 설정과 DB 연결을 업무 모듈의 공통 기반으로 제공한다. */
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        ...createDatabaseOptions(config.getOrThrow<string>('DATABASE_URL')),
        autoLoadEntities: true,
      }),
    }),
    HealthModule,
    TiersModule,
    UsersModule,
    PlayersModule,
    MatchesModule,
    PromotionMatchesModule,
    RankSnapshotsModule,
    RankingsModule,
    AuthModule,
  ],
})
export class AppModule {}
