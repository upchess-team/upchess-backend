import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { validateEnvironment } from '../../config/environment.js';
import { createDatabaseOptions } from '../../database/database-options.js';
import { CreateTiers1795521496000 } from '../../database/migrations/1795521496000-CreateTiers.js';
import { Tier } from './tier.entity.js';

let source: DataSource;

beforeAll(async () => {
  const env = validateEnvironment({ ...process.env, NODE_ENV: 'test' });
  source = new DataSource({
    ...createDatabaseOptions(env.DATABASE_URL),
    entities: [Tier],
    migrations: [CreateTiers1795521496000],
  });
  await source.initialize();
  // 마이그레이션으로 만든 스키마에서 기본 키 제약을 검증한다.
  await source.runMigrations();
});

afterAll(async () => {
  if (source?.isInitialized) await source.destroy();
});

it('같은 티어 코드의 두 번째 등록을 거부한다', async () => {
  const tier = {
    code: randomUUID(),
    weight: 1,
    tierGroup: '테스트',
    isPromotionGate: false,
  };

  // 중복 등록으로 실패한 트랜잭션이 첫 등록까지 롤백한다.
  const insertTwice = source.transaction(async (manager) => {
    const tiers = manager.getRepository(Tier);
    await tiers.insert(tier);
    await tiers.insert(tier);
  });

  // 연결 실패 등 다른 오류가 중복 거부로 오인되는 것을 막는다.
  await expect(insertTwice).rejects.toMatchObject({
    driverError: { code: '23505' },
  });
});
