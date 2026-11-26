import validator from 'validator';
import { z } from 'zod';
import { emailSchema } from './email.schema.js';

const passwordLength = { min: 15, max: 128 };
const passwordError = `비밀번호는 ${passwordLength.min}~${passwordLength.max}자여야 합니다.`;

/** 계정 생성에 필요한 필드만 허용하고 같은 규칙을 Swagger에 제공한다. */
export const registerSchema = z.strictObject(
  {
    email: emailSchema,
    // 이모지와 변형 선택자를 포함한 비밀번호도 기존 가입 규칙과 같은 단위로 센다.
    password: z
      .string({ error: passwordError })
      .refine(
        (value) => validator.isLength(value, passwordLength),
        passwordError,
      )
      .meta({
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
