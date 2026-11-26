import { StandardSchemaValidationPipe, ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/** 모든 API 요청에 일관된 입력 검증과 API 계약을 적용한다. */
export function configureApp(app: INestApplication, corsOrigin: string) {
  app.setGlobalPrefix('api');
  app.enableCors({ origin: corsOrigin, credentials: true });
  app.useGlobalPipes(
    new StandardSchemaValidationPipe(),
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  const config = new DocumentBuilder()
    .addBearerAuth()
    .addCookieAuth(
      'refresh_token',
      { type: 'apiKey', in: 'cookie' },
      'refresh_token',
    )
    .addTag(
      'auth',
      [
        '로그인 응답의 `accessToken`을 보호된 API의 `Authorization: Bearer <accessToken>` 헤더에 넣습니다.',
        "프론트와 API의 origin이 다르면 로그인·갱신·로그아웃 요청에 `credentials: 'include'`를 설정합니다. 갱신 쿠키는 브라우저가 관리하며 같은 사이트에서 전송됩니다.",
        '앱을 다시 열었거나 보호된 API가 401을 반환하면 본문 없이 `POST /api/auth/refresh`를 호출합니다. 동시에 필요한 갱신은 하나의 요청으로 합칩니다.',
        '갱신에 성공하면 새 토큰으로 원래 요청을 한 번 재시도합니다. 갱신이 401이면 저장한 액세스 토큰을 지우고 로그인 화면으로 이동합니다.',
      ].join('\n\n'),
    )
    .setTitle('UPCHESS API')
    .setDescription('UPCHESS 클럽 백엔드 API')
    .setVersion('0.1.0')
    .build();
  SwaggerModule.setup('api/docs', app, () =>
    SwaggerModule.createDocument(app, config),
  );
}
