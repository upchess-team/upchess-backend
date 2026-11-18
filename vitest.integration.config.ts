import { defineConfig } from 'vitest/config';
import baseConfig from './vitest.config.js';

/** 실제 DB 검증을 기본 테스트와 분리해 명시적으로 실행한다. */
export default defineConfig({
  ...baseConfig,
  test: {
    ...baseConfig.test,
    include: ['test/**/*.integration-spec.ts'],
    env: { NODE_ENV: 'test' },
  },
});
