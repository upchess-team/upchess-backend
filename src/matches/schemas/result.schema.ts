import { z } from 'zod';

/** 경기 입력과 정정이 랭킹 집계에서 해석하는 결과 코드를 공유한다. */
export const resultSchema = z
  .enum(['A_WIN', 'B_WIN', 'DRAW'])
  .describe('A_WIN은 백 승, B_WIN은 흑 승, DRAW는 무승부입니다.');
