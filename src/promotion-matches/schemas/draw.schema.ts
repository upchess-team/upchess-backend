import { z } from 'zod';

/** 추첨 가능한 티어만 지정하고 참가자는 서버가 고른다. */
export const drawSchema = z.strictObject({
  tierCode: z.string().trim().min(1),
});

/** 검증된 추첨 입력을 컨트롤러에 전달한다. */
export type DrawDto = z.infer<typeof drawSchema>;

/** 저장된 대진과 결과 경기의 연결 상태를 회원에게 제공한다. */
export const pairingSchema = z.object({
  id: z.uuid(),
  tierCode: z.string(),
  playerAId: z.uuid(),
  playerBId: z.uuid(),
  status: z.enum(['pending', 'completed', 'cancelled']),
  matchId: z.uuid().nullable(),
  drawnAt: z.iso.datetime(),
});
