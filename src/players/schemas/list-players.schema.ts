import { z } from 'zod';

/** 대국에 참가할 수 있는 선수의 식별 정보만 목록에 공개한다. */
export const playerListSchema = z.array(
  z.object({ id: z.uuid(), name: z.string(), tierCode: z.string() }),
);

/** 선수 선택 목록의 반환 타입과 Swagger 계약을 일치시킨다. */
export type PlayerListDto = z.infer<typeof playerListSchema>;
