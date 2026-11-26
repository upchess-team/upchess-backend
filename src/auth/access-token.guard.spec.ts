import { UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomBytes, randomUUID } from 'node:crypto';
import { expect, it } from 'vitest';
import { AccessTokenGuard } from './access-token.guard.js';

const jwt = new JwtService({ secret: randomBytes(32) });
const guard = new AccessTokenGuard(jwt);

function requestContext(token: string) {
  const request = {
    headers: { authorization: 'Bearer ' + token },
    userId: undefined,
  };
  const context = {
    switchToHttp: () => ({ getRequest: () => request }),
  } as ExecutionContext;
  return { request, context };
}

it('서명된 회원 식별자를 요청에 전달한다', async () => {
  const sub = randomUUID();
  const { request, context } = requestContext(
    jwt.sign({ sub }, { expiresIn: '15m' }),
  );
  await expect(guard.canActivate(context)).resolves.toBe(true);
  expect(request.userId).toBe(sub);
});

it('서명이 유효해도 만료 시각이 없는 토큰은 거절한다', async () => {
  const { context } = requestContext(jwt.sign({ sub: randomUUID() }));
  await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
    UnauthorizedException,
  );
});
