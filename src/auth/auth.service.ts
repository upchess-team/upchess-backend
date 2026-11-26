import { randomUUID } from 'node:crypto';
import { JwtService } from '@nestjs/jwt';
import type { LoginDto, LoginResponseDto } from './schemas/login.schema.js';
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { hash, verify } from '@node-rs/argon2';
import { DataSource, QueryFailedError } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import type {
  RegisterDto,
  RegisteredUserDto,
} from './schemas/register.schema.js';
import { LocalCredential } from './entities/local-credential.entity.js';

const hashOptions = { memoryCost: 19456, timeCost: 2, parallelism: 1 };

/** 회원과 로컬 인증 정보가 하나의 계정으로 등록되도록 관리한다. */
@Injectable()
export class AuthService {
  // 미가입 주소도 같은 비용으로 검증해 응답 시간으로 계정 유무가 드러나는 것을 줄인다.
  private readonly dummyHash = hash(randomUUID(), hashOptions);

  constructor(
    private readonly source: DataSource,
    private readonly jwt: JwtService,
  ) {}

  async login({ email, password }: LoginDto): Promise<LoginResponseDto> {
    const credential = await this.source
      .getRepository(LocalCredential)
      .createQueryBuilder('credential')
      .innerJoin(User, 'member', 'member.id = credential.userId')
      .addSelect('credential.passwordHash')
      // 가입 고유 인덱스와 같은 식으로 과거 이메일의 공백과 대소문자를 처리한다.
      .where('lower(btrim(member.email)) = lower(btrim(:email))', { email })
      .getOne();
    const valid = await verify(
      credential?.passwordHash ?? (await this.dummyHash),
      password,
    );
    if (!credential || !valid) {
      throw new UnauthorizedException(
        '이메일 또는 비밀번호가 올바르지 않습니다.',
      );
    }
    return {
      accessToken: await this.jwt.signAsync({ sub: credential.userId }),
    };
  }

  async register({ email, password }: RegisterDto): Promise<RegisteredUserDto> {
    // Argon2id 계산 중에는 DB 연결을 점유하지 않는다.
    const passwordHash = await hash(password, hashOptions);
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
