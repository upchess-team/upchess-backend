import { z } from 'zod';

/** 일반 경기와 승급전 모두 PostgreSQL에 저장할 수 있는 경기일을 받는다. */
export const playedOnSchema = z.iso
  .date()
  .refine(
    (date) => !date.startsWith('0000'),
    '경기 연도는 1년 이상이어야 합니다.',
  );
