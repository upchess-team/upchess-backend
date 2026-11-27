import { z } from 'zod';

/** 등록과 이름 수정에 같은 표시 이름 규칙을 적용한다. */
export const playerNameSchema = z
  .string()
  .trim()
  .min(1)
  .meta({ example: '김민수' });
