import 'reflect-metadata';
import { Body, Controller, Post } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getDataSourceToken } from '@nestjs/typeorm';
import { IsInt, Min } from 'class-validator';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { configureApp } from '../src/configure-app.js';
import { HealthController } from '../src/health/health.controller.js';

class ProbeDto {
  @IsInt()
  @Min(1)
  count!: number;
}

@Controller('probe')
class ProbeController {
  @Post()
  create(@Body() body: ProbeDto) {
    return body;
  }
}

describe('공통 API 설정', () => {
  let app: INestApplication;
  const query = vi.fn().mockResolvedValue([{ '?column?': 1 }]);

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [HealthController, ProbeController],
      providers: [{ provide: getDataSourceToken(), useValue: { query } }],
    }).compile();
    app = module.createNestApplication();
    configureApp(app, 'http://localhost:3000');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('API prefix와 생존 상태를 제공한다', async () => {
    await request(app.getHttpServer())
      .get('/api/health')
      .expect(200, { status: 'ok' });
    await request(app.getHttpServer()).get('/health').expect(404);
  });

  it('DB 장애를 접속 정보 없이 503으로 응답한다', async () => {
    query.mockRejectedValueOnce(new Error('민감한 DB 연결 정보'));
    const response = await request(app.getHttpServer())
      .get('/api/health/ready')
      .expect(503);
    expect(JSON.stringify(response.body)).not.toContain('민감한');
  });

  it('선언되지 않은 필드와 잘못된 DTO 입력을 거부한다', async () => {
    await request(app.getHttpServer())
      .post('/api/probe')
      .send({ count: 1 })
      .expect(201, { count: 1 });
    await request(app.getHttpServer())
      .post('/api/probe')
      .send({ count: 0 })
      .expect(400);
    await request(app.getHttpServer())
      .post('/api/probe')
      .send({ count: 1, admin: true })
      .expect(400);
  });

  it('Swagger에 실제 API 경로를 포함한다', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(200);
    expect(response.body.paths).toHaveProperty('/api/health/ready');
  });

  it('허용된 프론트 origin으로 CORS를 제한한다', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/health')
      .set('Origin', 'http://localhost:3000')
      .expect(200);
    expect(response.headers['access-control-allow-origin']).toBe(
      'http://localhost:3000',
    );
    const other = await request(app.getHttpServer())
      .get('/api/health')
      .set('Origin', 'https://other.example')
      .expect(200);
    expect(other.headers['access-control-allow-origin']).not.toBe(
      'https://other.example',
    );
  });
});
