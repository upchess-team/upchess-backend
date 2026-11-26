import { z } from 'zod';
import { emailSchema } from './email.schema.js';

/** 로그인은 저장된 비밀번호를 그대로 대조하므로 신규 가입 길이 정책을 적용하지 않는다. */
export const loginSchema = z.strictObject({
  email: emailSchema,
  password: z.string().min(1).meta({ format: 'password', writeOnly: true }),
});

/** 로그인 입력 타입을 요청 검증과 일치시킨다. */
export type LoginDto = z.infer<typeof loginSchema>;

/** 로그인 응답에는 서명된 액세스 토큰만 공개한다. */
export const loginResponseSchema = z.object({ accessToken: z.string() });

/** 서비스 반환 타입을 로그인 응답 계약과 일치시킨다. */
export type LoginResponseDto = z.infer<typeof loginResponseSchema>;
