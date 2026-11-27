import { z } from 'zod';

/** 내 프로필에 노출할 계정 필드를 명시한다. */
export const profileSchema = z.object({
  id: z.uuid(),
  email: z.string(),
  role: z
    .enum(['admin', 'member'])
    .describe('현재 회원의 클럽 운영 권한입니다.'),
  nickname: z.string().nullable(),
});

/** 회원 조회 결과를 프로필 응답 계약에 맞춘다. */
export type ProfileDto = z.infer<typeof profileSchema>;
