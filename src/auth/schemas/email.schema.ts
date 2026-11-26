import validator from 'validator';
import { z } from 'zod';

const emailError = '올바른 이메일 주소를 입력하세요.';

/** 인증 API가 이메일의 앞뒤 공백과 국제화 주소를 일관되게 처리하도록 한다. */
export const emailSchema = z
  .string({ error: emailError })
  .trim()
  .refine((value) => validator.isEmail(value), emailError)
  .meta({ format: 'email', example: 'player@example.com' });
