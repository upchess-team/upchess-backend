import { expect, it } from 'vitest';
import { registerPlayerSchema } from './register-player.schema.js';

it('선수 등록 요청으로 시작 티어나 연결 계정을 지정할 수 없다', () => {
  const name = '김민수';
  expect(
    registerPlayerSchema.safeParse({ name, tierCode: 'MASTER' }).success,
  ).toBe(false);
  expect(
    registerPlayerSchema.safeParse({ name, userId: crypto.randomUUID() })
      .success,
  ).toBe(false);
});
