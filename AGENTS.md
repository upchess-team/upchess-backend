# 프로젝트 지침

## 아키텍처

- NestJS + TypeScript 기반 REST API이며 TypeORM + PostgreSQL을 사용한다.
- 새 도메인을 시작할 때는 저장소 루트에서 `pnpm exec nest g resource <도메인명> --type rest`를 실행해 기본 파일을 생성한다. CRUD 엔드포인트 생성 여부는 해당 도메인의 구현 범위에 맞춰 선택한다.
- 신규 요청은 Zod 스키마와 StandardSchemaValidationPipe로 검증하고, 같은 스키마로 Swagger/OpenAPI 요청 계약을 생성한다. 기존 클래스 기반 DTO는 ValidationPipe로 검증한다.
- Zod 스키마는 `src/<도메인>/schemas/<동작>.schema.ts`에 둔다. 한 API 동작의 요청·응답 스키마와 `z.infer` 타입은 같은 파일에 두고, 테스트는 옆에 `<동작>.schema.spec.ts`로 작성한다.
- 여러 동작에서 같은 기준으로 검증하는 필드는 해당 도메인의 `schemas/<필드>.schema.ts`로 추출한다. 이메일 형식은 인증 도메인에서 공유하고, 신규 비밀번호의 길이처럼 목적에 따라 달라지는 규칙은 해당 동작에 둔다.
- 프론트엔드와 별도 저장소를 유지하고 상대 앱의 소스를 직접 import하지 않는다.
- 업무 규칙과 권한 검증은 백엔드에서 처리한다. 인증 방식과 업무 스키마는 확정 전에 추측해서 구현하지 않는다.
- DB 스키마 변경은 마이그레이션으로 관리하고 `synchronize: false`를 유지한다.
- 같은 트랜잭션 안에서는 해당 EntityManager에서 얻은 Repository를 사용한다.
- DB 통합 테스트는 이름이 `_test`로 끝나는 별도 DB에서만 실행한다.
- 시즌제와 자동 승급·강등은 첫 버전 범위에 포함하지 않는다.
- 원문과 미정 항목, 실행 절차는 `README.md`를 참고한다.
- 인프라 구성은 보류한다. 사용자가 명시적으로 요청하기 전에는 CI/CD, Docker, 배포·호스팅 설정을 추가하지 않는다.

## 개발 명령

- 패키지 관리: pnpm
- 로컬 서버: `pnpm start:dev`
- 정적 검사: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`
- 기본 테스트: `pnpm test`
- 실제 DB 테스트: `pnpm test:integration`
- 빌드: `pnpm build`

## 테스트

- TDD는 실패하는 테스트 작성, 최소 구현, 리팩터링 순서로 진행한다.
- 테스트는 대상 코드와 같은 폴더에 두는 co-location 방식을 따른다. 별도 최상위 `test/` 폴더를 만들지 않는다.
- 단위 테스트는 `*.spec.ts`, DB 통합 테스트는 `*.integration-spec.ts`로 작성하며 빌드 산출물에서 모두 제외한다.
- e2e 테스트는 보류한다.

## 주석

주석은 모든 export에 단일 라인 JSDoc(`/** ... */`), 함수 본문 안 비자명 로직에 한 줄 `//`로 WHY(의도·함정)를 적는다. 본문은 한국어, 식별자는 영어. 멀티라인 블록·`@param`/`@returns` 태그·코드 받아쓰기(WHAT)는 금지한다. 한 줄에 안 들어가면 주석 문제가 아니라 코드 분리·네이밍 신호다. 기초 개념(fail-fast, barrel 등)도 풀어쓰지 말고 한 줄 안에 단어로 녹인다. 보안 위험·법적 구속처럼 길게 풀 정당한 이유가 있을 때만 멀티라인을 허용한다.
