import { describe, expect, it } from 'vitest';
import { validateEnvironment } from './environment.js';

const valid = { DATABASE_URL: 'postgresql://localhost/upchess' };

describe('환경변수 검증', () => {
  it('PORT를 숫자로 정규화한다', () => {
    expect(validateEnvironment({ ...valid, PORT: '4000' }).PORT).toBe(4000);
  });

  it.each(['0', '65536', 'abc', '3.5'])('잘못된 PORT %s를 거부한다', (port) => {
    expect(() => validateEnvironment({ ...valid, PORT: port })).toThrow('PORT');
  });

  it.each(['', 'mysql://localhost/upchess', 'postgresql://localhost/'])(
    '잘못된 DB 설정을 거부한다',
    (url) => {
      expect(() => validateEnvironment({ DATABASE_URL: url })).toThrow(
        'DATABASE_URL',
      );
    },
  );

  it('테스트에서 일반 DB 연결을 거부한다', () => {
    expect(() => validateEnvironment({ ...valid, NODE_ENV: 'test' })).toThrow(
      '_test',
    );
  });

  it('테스트 전용 DB 연결은 허용한다', () => {
    expect(() =>
      validateEnvironment({
        NODE_ENV: 'test',
        DATABASE_URL: 'postgresql://localhost/upchess_test',
      }),
    ).not.toThrow();
  });

  it.each(['*', 'https://example.com/path', 'https://example.com/'])(
    'origin %s를 거부한다',
    (origin) => {
      expect(() =>
        validateEnvironment({ ...valid, CORS_ORIGIN: origin }),
      ).toThrow('CORS_ORIGIN');
    },
  );
});
