import { describe, expect, it } from 'vitest';
import { registerSchema } from './register.schema.js';

describe('회원가입 입력 스키마', () => {
  it('국제화 이메일의 앞뒤 공백을 제거하고 한글·영문·숫자·기호를 조합한 비밀번호를 허용한다', () => {
    const email = '선수@example.com';
    const password = '체스Knight7!';
    expect(
      registerSchema.parse({ email: ' ' + email + ' ', password }),
    ).toEqual({
      email,
      password,
    });
  });

  it('길이가 충분해도 특수문자가 없으면 거부한다', () => {
    expect(
      registerSchema.safeParse({
        email: 'player@example.com',
        password: '체스Knight7',
      }).success,
    ).toBe(false);
  });

  it('구두점과 기호를 비밀번호에 그대로 허용한다', () => {
    const password = '!@_#$%&🔒';
    expect(
      registerSchema.parse({ email: 'player@example.com', password }).password,
    ).toBe(password);
  });

  it('위치와 관계없이 공백과 제어 문자를 거부한다', () => {
    const email = 'player@example.com';
    const base = 'Knight7!';
    for (const password of [
      ' ' + base,
      base + '\n',
      base + '\t',
      'a b' + base,
      base + '\u200b',
    ]) {
      expect(registerSchema.safeParse({ email, password }).success).toBe(false);
    }
  });

  it('보충 평면의 문자도 코드 포인트 단위로 8~30자 경계를 검사한다', () => {
    for (const length of [7, 8, 30, 31]) {
      const result = registerSchema.safeParse({
        email: 'player@example.com',
        password: '𠮷'.repeat(length - 1) + '🔒',
      });
      expect(result.success).toBe(length === 8 || length === 30);
    }
  });
});
