import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/configure-app.js';

describe('PostgreSQL 통합', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    configureApp(app, 'http://localhost:3000');
    await app.init();
  }, 30000);

  afterAll(async () => {
    await app?.close();
  });

  it('실제 PostgreSQL 쿼리로 준비 상태를 확인한다', async () => {
    await request(app.getHttpServer())
      .get('/api/health/ready')
      .expect(200, { status: 'ok' });
  });

  it('테스트 DB에 연결하며 자동 스키마 변경을 비활성화한다', async () => {
    const source = app.get(DataSource);
    const rows = await source.query('SELECT current_database() AS name');
    expect(rows[0].name).toMatch(/_test$/);
    expect(source.options.synchronize).toBe(false);
    expect(source.options.migrationsRun).toBe(false);
  });
});
