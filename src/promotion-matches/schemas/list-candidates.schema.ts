import { z } from 'zod';

/** 승급 대기자 목록을 티어와 선수 이름으로 표시한다. */
export const candidateListSchema = z.array(
  z.object({ id: z.uuid(), name: z.string(), tierCode: z.string() }),
);

/** 조회 서비스가 공개할 선수 정보만 반환한다. */
export type CandidateListDto = z.infer<typeof candidateListSchema>;
