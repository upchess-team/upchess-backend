import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './configure-app.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  configureApp(app, config.getOrThrow<string>('CORS_ORIGIN'));
  app.enableShutdownHooks();
  await app.listen(config.getOrThrow<number>('PORT'));
}

bootstrap().catch(() => {
  // 연결 문자열 등 민감한 설정이 예외에 섞여 출력되는 것을 막는다.
  Logger.error('서버를 시작하지 못했습니다. 환경변수와 DB 연결을 확인하세요.');
  process.exitCode = 1;
});
