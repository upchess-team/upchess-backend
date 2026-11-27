import { z } from 'zod';

/** 확정 목록에서는 날짜와 스냅샷 식별자를 제공한다. */
export const snapshotSchema = z.object({
  id: z.uuid(),
  snapshotDate: z.iso.date(),
});

/** 확정된 순위는 선수의 현재 티어나 전적으로 재계산하지 않는다. */
export const snapshotDetailSchema = snapshotSchema.extend({
  entries: z.array(
    z.object({ playerId: z.uuid(), position: z.int().positive() }),
  ),
});

/** 상세 조회 타입을 공개 응답과 일치시킨다. */
export type SnapshotDetail = z.infer<typeof snapshotDetailSchema>;
