import {
  createParamDecorator,
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { z } from 'zod';

const claims = z.object({ sub: z.uuid(), exp: z.number().int() });
type AuthRequest = { headers: { authorization?: string }; userId?: string };

/** 액세스 토큰의 서명과 수명을 검증한 뒤 회원 식별자를 요청에 연결한다. */
@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const token = /^Bearer +([^\s]+)$/i.exec(
      request.headers.authorization ?? '',
    )?.[1];
    if (!token) throw new UnauthorizedException();
    try {
      const payload = await this.jwt.verifyAsync(token, {
        algorithms: ['HS256'],
      });
      request.userId = claims.parse(payload).sub;
    } catch {
      throw new UnauthorizedException();
    }
    return true;
  }
}

/** 보호된 경로가 요청 본문의 식별자 대신 검증된 회원 식별자를 쓰게 한다. */
export const CurrentUserId = createParamDecorator(
  (_data: unknown, context: ExecutionContext) =>
    context.switchToHttp().getRequest<AuthRequest>().userId,
);
