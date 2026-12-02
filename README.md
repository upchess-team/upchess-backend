# upchess-backend

UPCHESS 단일 클럽의 선수·전적·랭킹을 관리할 NestJS REST API입니다.

[아키텍처 원문](https://app.notion.com/p/4183b4cce74080f1be2ff64d28a5489c)을 기준으로 NestJS, TypeScript, TypeORM, PostgreSQL을 구성했습니다. 요청 검증은 ValidationPipe와 class-validator, API 계약은 Swagger/OpenAPI를 사용합니다.

## 로컬 실행

Node.js 22.12 이상과 pnpm 10.33.0이 필요합니다. 별도로 준비된 PostgreSQL의 접속 정보를 `.env`의 `DATABASE_URL`에 설정합니다.

```sh
pnpm install
cp .env.example .env
pnpm start:dev
```

- API: http://localhost:3001/api
- 생존 확인: http://localhost:3001/api/health
- DB 준비 확인: http://localhost:3001/api/health/ready
- Swagger: http://localhost:3001/api/docs
- OpenAPI JSON: http://localhost:3001/api/docs-json

`.env.example`의 접속 정보는 로컬 개발 전용 예시입니다. 프론트 기본 origin은 `http://localhost:3000`입니다.

## 검증

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

기본 테스트는 DB 없이 환경변수를 검증합니다. 실제 DB 연결과 자동 스키마 변경 설정은 별도 통합 테스트로 검증합니다. HTTP e2e 테스트는 현재 구성하지 않습니다.

테스트는 대상 코드와 같은 폴더에 둡니다(co-location). 단위 테스트는 `*.spec.ts`, DB 통합 테스트는 `*.integration-spec.ts`로 작성하며, 두 종류 모두 빌드 산출물에서 제외합니다. TDD는 실패하는 테스트 작성, 최소 구현, 리팩터링 순서로 진행합니다.

```sh
pnpm test:integration
```

통합 테스트를 실행하기 전에 `DATABASE_URL`을 별도의 테스트 DB 접속 정보로 설정합니다. 테스트 DB 이름은 `_test`로 끝나야 합니다.

## DB 변경

자동 동기화와 서버 시작 시 자동 마이그레이션을 모두 끕니다. 로컬에서는 먼저 `DATABASE_URL`이 개발 전용 DB를 가리키는지 확인합니다. Entity 변경 후 마이그레이션 파일을 생성하고 SQL을 검토한 다음 개발 DB에 적용합니다.

```sh
pnpm migration:generate src/database/migrations/AddPlayers
pnpm migration:show
pnpm migration:run
```

명령은 먼저 TypeScript를 빌드한 뒤 서버와 같은 설정의 DataSource를 사용합니다.

개발 DB에서 마지막 마이그레이션을 되돌릴 때는 `pnpm migration:revert`를 사용합니다. 변경을 검증한 뒤 마이그레이션 파일과 해당 스키마를 사용하는 코드를 함께 커밋합니다.

운영 배포 순서는 백엔드 `main` push → 해당 커밋 검사·빌드 → 운영 환경에서 `pnpm migration:run` → 성공 시 운영 트래픽 전환입니다. TypeORM은 아직 적용하지 않은 마이그레이션만 실행합니다. 실패하면 트래픽 전환을 중단합니다.

## FigJam ERD 플러그인

팀원은 저장소를 내려받은 뒤 Figma 데스크톱 앱에서 한 번 로컬 등록한다.

1. [UPCHESS ERD 보드](https://www.figma.com/board/zYFHjXQfukLPbUtHJ24yZO/upchess-ERD?node-id=16-807)를 열고 `Plugins → Development → Import plugin from manifest…`를 선택한다.
2. 이 저장소의 [manifest.json](tools/figjam-erd-fk/manifest.json)을 선택한다. 기존에 다운로드 폴더의 개발판을 등록했다면 등록 경로를 이 파일로 바꾼다. 중복 등록 메시지가 나오면 기존 개발판 등록을 해제한 뒤 다시 가져온다.
3. `Plugins → Development → UPCHESS FK 강조`를 실행하고 테이블을 클릭한다. 노랑은 선택한 테이블을 참조하는 관계, 파랑은 선택한 테이블이 참조하는 관계다. 빈 곳을 클릭하면 강조가 풀린다.

다음에 보드를 열면 3번부터 진행한다. 플러그인을 업데이트하려면 같은 저장소에서 `git pull` 후 플러그인을 다시 실행한다. 패키지 설치나 백엔드 서버 실행은 필요 없다.

## 구현 범위

현재는 서버 실행과 DB 연결, 요청 검증, API 문서, 테스트를 위한 초기 구성입니다. 인프라 구성은 보류하며 CI/CD, 컨테이너, 배포·호스팅 설정은 사용자가 요청할 때 진행합니다. 선수·전적·랭킹·티어·추첨 API는 후속 구현 대상입니다. 인증 제공자와 세션·토큰 방식, 공개 범위와 관리자 권한, 경기별 전적 스키마는 원문의 미정 항목으로 유지합니다.

업무 규칙은 NestJS에서 관리하고, 함께 반영되는 변경은 같은 트랜잭션과 EntityManager에서 처리합니다. 순위 스냅샷은 확정 시점의 별도 기록으로 취급합니다. 첫 버전에는 시즌제와 자동 승급·강등을 도입하지 않습니다. 프론트 소스를 직접 import하지 않으며 API 계약은 OpenAPI로 맞춥니다.
