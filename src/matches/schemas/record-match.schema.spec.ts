import { randomUUID } from 'node:crypto';
import { expect, it } from 'vitest';
import { recordMatchSchema } from './record-match.schema.js';

it('UUID 표기가 달라도 같은 선수가 양쪽 색으로 기록될 수 없다', () => {
  const id = randomUUID();
  expect(
    recordMatchSchema.safeParse({
      playedOn: '2026-11-27',
      whitePlayerId: id,
      blackPlayerId: id.toUpperCase(),
      result: 'A_WIN',
    }).success,
  ).toBe(false);
});
