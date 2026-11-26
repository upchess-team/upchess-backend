import { ConflictException, Injectable } from '@nestjs/common';
import { hash } from '@node-rs/argon2';
import { DataSource, QueryFailedError } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import type {
  RegisterDto,
  RegisteredUserDto,
} from './schemas/register.schema.js';
import { LocalCredential } from './entities/local-credential.entity.js';

/** 회원과 로컬 인증 정보가 하나의 계정으로 등록되도록 관리한다. */
@Injectable()
export class AuthService {
  constructor(private readonly source: DataSource) {}

  async register({ email, password }: RegisterDto): Promise<RegisteredUserDto> {
    // Argon2id 계산 중에는 DB 연결을 점유하지 않는다.
    const passwordHash = await hash(password, {
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1,
    });
    try {
      return await this.source.transaction(async (manager) => {
        const user = await manager
          .getRepository(User)
          .save({ email, role: 'member' });
        await manager
          .getRepository(LocalCredential)
          .insert({ userId: user.id, passwordHash });
        return { id: user.id, email };
      });
    } catch (error) {
      // 동시 가입에서도 DB가 확정한 이메일 중복만 409로 응답한다.
      if (
        error instanceof QueryFailedError &&
        error.driverError.code === '23505' &&
        error.driverError.constraint === 'uq_users_email_ci'
      ) {
        throw new ConflictException('이미 사용 중인 이메일입니다.');
      }
      throw error;
    }
  }
}
