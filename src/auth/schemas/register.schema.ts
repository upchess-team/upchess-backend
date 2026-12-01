import { z } from 'zod';
import { emailSchema } from './email.schema.js';

const passwordLength = { min: 8, max: 30 };
const passwordError = `비밀번호는 ${passwordLength.min}~${passwordLength.max}자여야 합니다.`;

/** 계정 생성에 필요한 필드만 허용하고 같은 규칙을 Swagger에 제공한다. */
export const registerSchema = z.strictObject(
  {
    email: emailSchema,
    // Swagger의 길이 경계와 일치하도록 유니코드 코드 포인트 단위로 센다.
    password: z
      .string({ error: passwordError })
      .regex(
        /^[\p{L}\p{Nd}\p{P}\p{S}]+$/u,
        '비밀번호에는 공백 없이 문자, 숫자, 특수문자를 사용하세요.',
      )
      .regex(/[\p{P}\p{S}]/u, '비밀번호에 특수문자를 1개 이상 포함하세요.')
      .refine((value) => {
        const length = Array.from(value).length;
        return length >= passwordLength.min && length <= passwordLength.max;
      }, passwordError)
      .meta({
        description: `${passwordLength.min}~${passwordLength.max}자. 공백 없이 특수문자를 1개 이상 포함해야 합니다.`,
        format: 'password',
        writeOnly: true,
        minLength: passwordLength.min,
        maxLength: passwordLength.max,
      }),
  },
  { error: '이메일과 비밀번호만 입력하세요.' },
);

/** 서비스가 실제 검증을 통과한 가입 입력과 같은 타입을 사용한다. */
export type RegisterDto = z.infer<typeof registerSchema>;

/** 회원가입 응답에는 공개할 계정 식별자만 명시한다. */
export const registeredUserSchema = z.object({
  id: z.uuid(),
  email: emailSchema,
});

/** 응답 타입을 가입 응답의 Swagger 스키마와 일치시킨다. */
export type RegisteredUserDto = z.infer<typeof registeredUserSchema>;
