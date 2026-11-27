import { playedOnSchema } from './played-on.schema.js';
import { resultSchema } from './result.schema.js';
import { z } from 'zod';
import { MatchKind } from '../entities/match.entity.js';

const fields = {
  playedOn: playedOnSchema,
  whitePlayerId: z.uuid(),
  blackPlayerId: z.uuid(),
  result: resultSchema,
};

/** 경기 종류와 기록자는 서버가 결정하고 백·흑에는 서로 다른 선수를 요구한다. */
export const recordMatchSchema = z
  .strictObject({
    ...fields,
    requestId: z
      .uuid()
      .describe('한 경기 입력에 발급하고 재시도에 재사용하는 UUID입니다.'),
  })
  .refine(
    (match) =>
      match.whitePlayerId.toLowerCase() !== match.blackPlayerId.toLowerCase(),
    { path: ['blackPlayerId'], error: '백과 흑은 서로 다른 선수여야 합니다.' },
  );

/** 검증된 일반 경기 기록만 서비스에 전달한다. */
export type RecordMatchDto = z.infer<typeof recordMatchSchema>;

/** 저장 직후 경기 식별자와 실제 기록자를 확인할 수 있게 한다. */
export const recordedMatchSchema = z.object({
  ...fields,
  id: z.uuid(),
  matchType: z.literal(MatchKind.Normal),
  recordedBy: z.uuid(),
});

/** 저장 결과를 Swagger 응답 계약과 일치시킨다. */
export type RecordedMatchDto = z.infer<typeof recordedMatchSchema>;
