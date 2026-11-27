import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity.js';
import type { ProfileDto } from './schemas/profile.schema.js';

/** 로그인한 회원이 자신의 프로필만 조회하고 수정하도록 한다. */
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  async profile(id: string): Promise<ProfileDto> {
    const user = await this.users.findOne({
      where: { id },
      select: { id: true, email: true, nickname: true, role: true },
    });
    if (!user) throw new UnauthorizedException();
    return user;
  }

  async updateNickname(id: string, nickname: string): Promise<ProfileDto> {
    const result = await this.users.update(
      { id },
      { nickname },
      { returning: ['id', 'email', 'nickname', 'role'] },
    );
    if (!result.affected) throw new UnauthorizedException();
    return result.raw[0] as ProfileDto;
  }
}
