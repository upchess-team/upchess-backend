import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/** 실제 서버와 API 테스트에 같은 요청 검증·API 계약을 적용한다. */
export function configureApp(app: INestApplication, corsOrigin: string) {
  app.setGlobalPrefix('api');
  app.enableCors({ origin: corsOrigin });
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  const config = new DocumentBuilder()
    .setTitle('UPCHESS API')
    .setDescription('UPCHESS 클럽 백엔드 API')
    .setVersion('0.1.0')
    .build();
  SwaggerModule.setup('api/docs', app, () =>
    SwaggerModule.createDocument(app, config),
  );
}
