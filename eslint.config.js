import js from '@eslint/js';
import tseslint from 'typescript-eslint';

/** 빌드 산출물을 제외하고 소스와 테스트에 같은 정적 검사 기준을 적용한다. */
export default tseslint.config(
  { ignores: ['dist/**', 'coverage/**', 'node_modules/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
);
