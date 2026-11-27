import { z } from 'zod';
import { playedOnSchema } from '../../matches/schemas/played-on.schema.js';
import { resultSchema } from '../../matches/schemas/result.schema.js';

/** 백을 둔 대진 참가자와 결과를 받아 실제 대국의 색을 보존한다. */
export const completeSchema = z.strictObject({
  playedOn: playedOnSchema,
  whitePlayerId: z.uuid(),
  result: resultSchema,
});

/** 검증된 경기 결과를 대진 마감에 사용한다. */
export type CompleteDto = z.infer<typeof completeSchema>;
