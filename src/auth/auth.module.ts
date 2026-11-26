import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LocalCredential } from './entities/local-credential.entity.js';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';

/** 로컬 회원가입 API와 인증 정보 저장소를 연결한다. */
@Module({
  imports: [TypeOrmModule.forFeature([LocalCredential])],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
