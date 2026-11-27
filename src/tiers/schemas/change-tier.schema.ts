import { z } from 'zod';

/** 목표 티어를 지정해 재전송이 두 단계 변경으로 이어지지 않도록 한다. */
export const changeTierSchema = z.strictObject({
  toTier: z.string().trim().min(1),
  reason: z.string().trim().min(1),
});
/** 관리자 티어 변경 입력을 스키마에서 추론한다. */
export type ChangeTierDto = z.infer<typeof changeTierSchema>;

/** 현재 티어와 함께 저장한 변경 사유 및 처리자를 확인할 수 있게 한다. */
export const tierHistorySchema = z.object({
  id: z.uuid(),
  playerId: z.uuid(),
  fromTier: z.string(),
  toTier: z.string(),
  reason: z.string(),
  matchId: z.uuid().nullable(),
  changedBy: z.uuid(),
  createdAt: z.iso.datetime(),
});
