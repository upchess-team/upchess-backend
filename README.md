# upchess-backend

UPCHESS 단일 클럽의 선수·전적·랭킹을 관리할 NestJS REST API입니다.

[아키텍처 원문](https://app.notion.com/p/4183b4cce74080f1be2ff64d28a5489c)을 기준으로 NestJS, TypeScript, TypeORM, PostgreSQL을 구성했습니다. 요청 검증은 ValidationPipe와 class-validator, API 계약은 Swagger/OpenAPI를 사용합니다.

## 로컬 실행

Node.js 22.12 이상과 pnpm 10.33.0, Docker Compose가 필요합니다.

```sh
pnpm install
cp .env.example .env
docker compose up -d --wait db
pnpm start:dev
```

- API: http://localhost:3001/api
- 생존 확인: http://localhost:3001/api/health
- DB 준비 확인: http://localhost:3001/api/health/ready
- Swagger: http://localhost:3001/api/docs
- OpenAPI JSON: http://localhost:3001/api/docs-json

Compose는 PostgreSQL을 로컬 5433 포트에 바인딩합니다. `.env.example`의 접속 정보는 로컬 개발 전용 예시이며, 운영에서는 별도 환경변수를 주입합니다. 프론트 기본 origin은 `http://localhost:3000`입니다.

## 검증

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

기본 테스트는 DB 없이 환경변수 검증과 API prefix, DTO 검증, CORS, Swagger, DB 장애 응답을 확인합니다. 실제 DB 연결은 별도 통합 테스트로 검증합니다.

```sh
docker compose --profile test up -d --wait db-test
DATABASE_URL=postgresql://upchess:upchess_local@localhost:5434/upchess_test pnpm test:integration
docker compose --profile test stop db-test
```

통합 테스트는 이름이 `_test`로 끝나는 DB만 허용합니다. 테스트 DB는 개발 DB와 별도 컨테이너이며, 데이터는 임시 파일 시스템에 저장합니다. GitHub Actions도 PostgreSQL 전용 테스트 DB에서 같은 검사를 수행합니다.

## DB 변경

자동 동기화와 서버 시작 시 자동 마이그레이션을 모두 끕니다. Entity를 추가한 뒤 변경을 생성하고 SQL을 검토한 다음 적용합니다.

```sh
pnpm migration:generate src/database/migrations/AddPlayers
pnpm migration:show
pnpm migration:run
pnpm migration:revert
```

명령은 먼저 TypeScript를 빌드한 뒤 서버와 같은 설정의 DataSource를 사용합니다. 현재 업무 스키마는 미정이므로 Entity와 초기 마이그레이션은 없습니다.

## 구현 범위

현재는 서버 실행과 DB 연결, 요청 검증, API 문서, 테스트·CI를 위한 초기 구성입니다. 선수·전적·랭킹·티어·추첨 API는 후속 구현 대상입니다. 인증 제공자와 세션·토큰 방식, 공개 범위와 관리자 권한, 경기별 전적 스키마는 원문의 미정 항목으로 유지합니다.

업무 규칙은 NestJS에서 관리하고, 함께 반영되는 변경은 같은 트랜잭션과 EntityManager에서 처리합니다. 순위 스냅샷은 확정 시점의 별도 기록으로 취급합니다. 첫 버전에는 시즌제와 자동 승급·강등을 도입하지 않습니다. 프론트 소스를 직접 import하지 않으며 API 계약은 OpenAPI로 맞춥니다.

Playwright를 사용하는 브라우저 사용자 흐름 검증은 프론트엔드 구현 단계에서 구성합니다.
