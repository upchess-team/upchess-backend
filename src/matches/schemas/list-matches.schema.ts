import { z } from 'zod';
import { MatchKind } from '../entities/match.entity.js';
import { resultSchema } from './result.schema.js';

/** 빈 값이나 소수 페이지를 거절하고 첫 조회의 시작 위치를 정한다. */
export const listMatchesSchema = z.strictObject({
  page: z
    .string()
    .regex(/^[1-9]\d*$/)
    .pipe(z.coerce.number<string>().int().max(2147483647))
    .prefault('1'),
});

/** 서비스에 검증된 페이지 번호를 전달한다. */
export type ListMatchesDto = z.infer<typeof listMatchesSchema>;

/** 회원이 대국을 식별하고 다음 페이지가 있는지 판단할 수 있게 한다. */
export const matchListSchema = z.object({
  items: z.array(
    z.object({
      id: z.uuid(),
      playedOn: z.iso.date(),
      whitePlayerId: z.uuid(),
      whiteName: z.string(),
      blackPlayerId: z.uuid(),
      blackName: z.string(),
      result: resultSchema,
      matchType: z.enum(MatchKind),
    }),
  ),
  hasMore: z.boolean(),
});

/** 조회 서비스 결과와 Swagger 목록 계약을 일치시킨다. */
export type MatchListDto = z.infer<typeof matchListSchema>;
