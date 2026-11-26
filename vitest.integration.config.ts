import { randomBytes } from 'node:crypto';
import { defineConfig } from 'vitest/config';
import baseConfig from './vitest.config.js';

/** 실제 DB 검증을 기본 테스트와 분리해 명시적으로 실행한다. */
export default defineConfig({
  ...baseConfig,
  test: {
    ...baseConfig.test,
    // 빈 테스트 DB에서 서로 다른 스위트의 마이그레이션이 경합하지 않게 한다.
    fileParallelism: false,
    include: ['src/**/*.integration-spec.ts'],
    env: { NODE_ENV: 'test', JWT_SECRET: randomBytes(32).toString('hex') },
  },
});
