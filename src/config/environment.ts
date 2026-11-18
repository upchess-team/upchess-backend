/** 서버와 마이그레이션이 동일한 환경변수 검증 기준을 사용한다. */
export function validateEnvironment(input: Record<string, unknown>) {
  const nodeEnv = String(input.NODE_ENV ?? 'development');
  const port = Number(input.PORT ?? 3001);
  const databaseUrl = String(input.DATABASE_URL ?? '');
  const corsOrigin = String(input.CORS_ORIGIN ?? 'http://localhost:3000');

  if (!['development', 'test', 'production'].includes(nodeEnv)) {
    throw new Error(
      'NODE_ENV는 development, test, production 중 하나여야 합니다.',
    );
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT는 1부터 65535 사이의 정수여야 합니다.');
  }

  let database: URL;
  try {
    database = new URL(databaseUrl);
  } catch {
    throw new Error('DATABASE_URL에 올바른 PostgreSQL URL이 필요합니다.');
  }
  if (!['postgres:', 'postgresql:'].includes(database.protocol)) {
    throw new Error('DATABASE_URL은 PostgreSQL 프로토콜이어야 합니다.');
  }
  if (!database.hostname || database.pathname.length <= 1) {
    throw new Error('DATABASE_URL에 호스트와 DB 이름이 필요합니다.');
  }

  // 테스트 오설정으로 개발·운영 DB에 접근하는 것을 연결 전에 차단한다.
  if (
    nodeEnv === 'test' &&
    !decodeURIComponent(database.pathname).endsWith('_test')
  ) {
    throw new Error('테스트 DB 이름은 _test로 끝나야 합니다.');
  }

  let origin: URL;
  try {
    origin = new URL(corsOrigin);
  } catch {
    throw new Error('CORS_ORIGIN에 올바른 HTTP origin이 필요합니다.');
  }
  if (
    !['http:', 'https:'].includes(origin.protocol) ||
    origin.origin !== corsOrigin
  ) {
    throw new Error('CORS_ORIGIN은 경로가 없는 HTTP origin이어야 합니다.');
  }

  return {
    ...input,
    NODE_ENV: nodeEnv,
    PORT: port,
    DATABASE_URL: databaseUrl,
    CORS_ORIGIN: corsOrigin,
  };
}
