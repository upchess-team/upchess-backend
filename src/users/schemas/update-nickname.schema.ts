import { z } from 'zod';
import { profileSchema } from './profile.schema.js';

/** 빈 이름이나 계정 권한 필드가 수정에 섞이지 않도록 한다. */
export const updateNicknameSchema = z.strictObject({
  nickname: z.string().trim().min(1),
});

/** 검증을 통과한 닉네임만 서비스에 전달한다. */
export type UpdateNicknameDto = z.infer<typeof updateNicknameSchema>;

/** 수정 직후에도 조회와 같은 프로필을 반환한다. */
export const updatedProfileSchema = profileSchema;

/** 수정 결과와 문서의 응답 계약을 일치시킨다. */
export type UpdatedProfileDto = z.infer<typeof updatedProfileSchema>;
