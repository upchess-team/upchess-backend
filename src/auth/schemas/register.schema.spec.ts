import { describe, expect, it } from 'vitest';
import { registerSchema } from './register.schema.js';

describe('회원가입 입력 스키마', () => {
  it('국제화 이메일의 앞뒤 공백을 제거하고 한글·영문·숫자 비밀번호를 허용한다', () => {
    const email = '선수@example.com';
    const password = '체스Knight7'.repeat(2);
    expect(
      registerSchema.parse({ email: ' ' + email + ' ', password }),
    ).toEqual({
      email,
      password,
    });
  });

  it('위치와 관계없이 공백과 기호를 거부한다', () => {
    const email = 'player@example.com';
    const base = 'Knight7'.repeat(3);
    for (const password of [
      ' ' + base,
      base + '\n',
      base + '\t',
      'a b' + base,
      base + '!',
      base + '🔒',
      base + '\u200b',
    ]) {
      expect(registerSchema.safeParse({ email, password }).success).toBe(false);
    }
  });

  it('보충 평면의 문자도 코드 포인트 단위로 15~30자 경계를 검사한다', () => {
    for (const length of [14, 15, 30, 31]) {
      const result = registerSchema.safeParse({
        email: 'player@example.com',
        password: '𠮷'.repeat(length),
      });
      expect(result.success).toBe(length === 15 || length === 30);
    }
  });
});
