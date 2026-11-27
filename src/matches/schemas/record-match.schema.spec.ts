import { randomUUID } from 'node:crypto';
import { expect, it } from 'vitest';
import { recordMatchSchema } from './record-match.schema.js';

it('UUID 표기가 달라도 같은 선수가 양쪽 색으로 기록될 수 없다', () => {
  const id = randomUUID();
  expect(
    recordMatchSchema.safeParse({
      requestId: randomUUID(),
      playedOn: '2026-11-27',
      whitePlayerId: id,
      blackPlayerId: id.toUpperCase(),
      result: 'A_WIN',
    }).success,
  ).toBe(false);
});

it('경기마다 UUID 요청 식별자를 요구한다', () => {
  const match = {
    playedOn: '2026-11-27',
    whitePlayerId: randomUUID(),
    blackPlayerId: randomUUID(),
    result: 'DRAW',
  };
  expect(recordMatchSchema.safeParse(match).success).toBe(false);
  expect(
    recordMatchSchema.safeParse({ ...match, requestId: 'invalid' }).success,
  ).toBe(false);
  expect(
    recordMatchSchema.safeParse({ ...match, requestId: randomUUID() }).success,
  ).toBe(true);
});
