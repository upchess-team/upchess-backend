import { playerNameSchema } from './player-name.schema.js';
import { z } from 'zod';

/** 시작 티어와 계정 연결을 서버가 결정하도록 이름만 허용한다. */
export const registerPlayerSchema = z.strictObject({
  name: playerNameSchema,
});

/** 등록 서비스의 입력을 검증된 요청과 일치시킨다. */
export type RegisterPlayerDto = z.infer<typeof registerPlayerSchema>;

/** 운영 화면에 등록 직후의 선수 식별자와 상태를 전달한다. */
export const registeredPlayerSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  tierCode: z.literal('BRONZE_III'),
  status: z.literal('active'),
});

/** 등록 결과를 Swagger의 선수 응답 계약과 일치시킨다. */
export type RegisteredPlayerDto = z.infer<typeof registeredPlayerSchema>;
