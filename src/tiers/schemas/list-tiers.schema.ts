import { z } from 'zod';

/** 운영 화면에서 인접 단계와 승급 대기 여부를 구분할 수 있게 한다. */
export const tierListSchema = z.array(
  z.object({
    code: z.string(),
    weight: z.int(),
    tierGroup: z.string(),
    isPromotionGate: z.boolean(),
  }),
);
