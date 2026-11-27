import {
  ForbiddenException,
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AccessTokenGuard } from '../auth/access-token.guard.js';

/** 공개 설정이 꺼진 클럽에서도 로그인한 회원은 순위를 조회할 수 있다. */
@Injectable()
export class RankingsAccessGuard implements CanActivate {
  constructor(
    private readonly config: ConfigService,
    private readonly tokens: AccessTokenGuard,
  ) {}
  async canActivate(context: ExecutionContext) {
    if (this.config.get<string>('RANKINGS_PUBLIC') === 'true') return true;
    if (!context.switchToHttp().getRequest().headers.authorization)
      throw new ForbiddenException('랭킹 공개가 설정되지 않았습니다.');
    return this.tokens.canActivate(context);
  }
}
