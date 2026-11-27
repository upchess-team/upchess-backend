import { AdminGuard } from './admin.guard.js';
import { RefreshSession } from './entities/refresh-session.entity.js';
import { AccessTokenGuard } from './access-token.guard.js';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LocalCredential } from './entities/local-credential.entity.js';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';

/** 회원 인증에 필요한 저장소와 토큰 서명 설정을 연결한다. */
@Module({
  imports: [
    TypeOrmModule.forFeature([LocalCredential, RefreshSession]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const secret = config.getOrThrow<string>('JWT_SECRET');
        if (Buffer.byteLength(secret.trim()) < 32) {
          throw new Error(
            'JWT_SECRET에는 32바이트 이상의 난수 키가 필요합니다.',
          );
        }
        return {
          secret,
          signOptions: { algorithm: 'HS256', expiresIn: '15m' },
        };
      },
    }),
  ],
  controllers: [AuthController],
  exports: [JwtModule, AccessTokenGuard, AdminGuard],
  providers: [AuthService, AccessTokenGuard, AdminGuard],
})
export class AuthModule {}
