import { expect, it } from 'vitest';
import { updateResultSchema } from './update-result.schema.js';

it('결과 정정으로 참가 선수나 최초 기록자를 덮어쓸 수 없다', () => {
  for (const field of ['whitePlayerId', 'blackPlayerId', 'recordedBy']) {
    expect(
      updateResultSchema.safeParse({
        result: 'DRAW',
        [field]: crypto.randomUUID(),
      }).success,
    ).toBe(false);
  }
});
