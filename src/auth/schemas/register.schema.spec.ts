import { describe, expect, it } from 'vitest';
import { registerSchema } from './register.schema.js';

describe('회원가입 입력 스키마', () => {
  it('국제화 이메일의 앞뒤 공백만 제거하고 비밀번호의 공백을 보존한다', () => {
    const email = '선수@example.com';
    const password = ' 🔒'.repeat(8);
    expect(
      registerSchema.parse({ email: ' ' + email + ' ', password }),
    ).toEqual({
      email,
      password,
    });
  });

  it('이모지도 한 글자로 계산해 기존 비밀번호 길이 경계를 지킨다', () => {
    for (const length of [14, 15, 128, 129]) {
      const result = registerSchema.safeParse({
        email: 'player@example.com',
        password: '🔒'.repeat(length),
      });
      expect(result.success).toBe(length === 15 || length === 128);
    }
  });
});
