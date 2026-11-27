import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity.js';

/** JWT 발급 이후 변경된 관리자 권한도 다음 운영 요청부터 반영한다. */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly source: DataSource) {}

  async canActivate(context: ExecutionContext) {
    const { userId } = context.switchToHttp().getRequest<{ userId?: string }>();
    if (!userId) throw new UnauthorizedException();
    const user = await this.source.getRepository(User).findOne({
      where: { id: userId },
      select: { role: true },
    });
    if (!user) throw new UnauthorizedException();
    if (user.role !== 'admin')
      throw new ForbiddenException('관리자 권한이 필요합니다.');
    return true;
  }
}
