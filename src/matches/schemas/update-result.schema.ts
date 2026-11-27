import { z } from 'zod';
import { resultSchema } from './result.schema.js';

/** 일반 경기의 결과만 정정할 수 있도록 허용 필드를 제한한다. */
export const updateResultSchema = z.strictObject({ result: resultSchema });

/** 수정 입력을 결과 검증 규칙과 일치시킨다. */
export type UpdateResultDto = z.infer<typeof updateResultSchema>;

/** 잘못된 경기 식별자가 DB에 전달되기 전에 검증한다. */
export const matchIdSchema = z.uuid();
