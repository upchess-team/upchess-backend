import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

/** NestJS의 데코레이터 메타데이터를 테스트에서도 보존한다. */
export default defineConfig({
  plugins: [swc.vite({ module: { type: 'es6' } })],
  test: {
    environment: 'node',
    include: ['src/**/*.spec.ts', 'test/**/*.e2e-spec.ts'],
  },
});
