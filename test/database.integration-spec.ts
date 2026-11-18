import 'reflect-metadata';
import { Test, type TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';

describe('PostgreSQL 통합', () => {
  let module: TestingModule;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    await module.init();
  }, 30000);

  afterAll(async () => {
    await module?.close();
  });

  it('실제 PostgreSQL 쿼리를 실행한다', async () => {
    const rows = await module.get(DataSource).query('SELECT 1 AS value');
    expect(rows).toEqual([{ value: 1 }]);
  });

  it('테스트 DB에 연결하며 자동 스키마 변경을 비활성화한다', async () => {
    const source = module.get(DataSource);
    const rows = await source.query('SELECT current_database() AS name');
    expect(rows[0].name).toMatch(/_test$/);
    expect(source.options.synchronize).toBe(false);
    expect(source.options.migrationsRun).toBe(false);
  });
});
