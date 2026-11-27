import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import { ConflictException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { beforeAll, afterAll, expect, it } from 'vitest';
import { validateEnvironment } from '../config/environment.js';
import { createDatabaseOptions } from '../database/database-options.js';
import { AddMatchRequestId1795750000000 } from '../database/migrations/1795750000000-AddMatchRequestId.js';
import { CreateTiers1795521496000 } from '../database/migrations/1795521496000-CreateTiers.js';
import { CreateClubSchema1795576020081 } from '../database/migrations/1795576020081-CreateClubSchema.js';
import { Match } from '../matches/entities/match.entity.js';
import { Player } from '../players/entities/player.entity.js';
import { Tier } from '../tiers/entities/tier.entity.js';
import { User } from '../users/entities/user.entity.js';
import { PromotionMatch } from './entities/promotion-match.entity.js';
import { PromotionMatchesService } from './promotion-matches.service.js';

const tierCode = randomUUID();
const admin = randomUUID();
let db: DataSource;
let service: PromotionMatchesService;

beforeAll(async () => {
  const env = validateEnvironment({ ...process.env, NODE_ENV: 'test' });
  db = new DataSource({
    ...createDatabaseOptions(env.DATABASE_URL),
    entities: [Tier, User, Player, Match, PromotionMatch],
    migrations: [
      CreateTiers1795521496000,
      CreateClubSchema1795576020081,
      AddMatchRequestId1795750000000,
    ],
  });
  await db.initialize();
  await db.runMigrations();
  await db.getRepository(Tier).insert({
    code: tierCode,
    weight: 6,
    tierGroup: '테스트',
    isPromotionGate: true,
  });
  await db.getRepository(User).insert({
    id: admin,
    email: admin + '@example.com',
    nickname: '테스트',
    role: 'admin',
  });
  await db
    .getRepository(Player)
    .insert(
      ['가', '나', '다'].map((name) => ({ name, tierCode, status: 'active' })),
    );
  service = new PromotionMatchesService(db);
});
afterAll(async () => {
  if (!db?.isInitialized) return;
  try {
    await db.getRepository(PromotionMatch).delete({ tierCode });
    await db.getRepository(Match).delete({ recordedBy: admin });
    await db.getRepository(Player).delete({ tierCode });
    await db.getRepository(User).delete(admin);
    await db.getRepository(Tier).delete(tierCode);
  } finally {
    await db.destroy();
  }
});

it('동시 추첨은 중복 출전을 막고 취소한 두 선수는 다시 추첨할 수 있다', async () => {
  const results = await Promise.allSettled([
    service.draw(tierCode),
    service.draw(tierCode),
  ]);
  expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
  expect(results).toContainEqual({
    status: 'rejected',
    reason: expect.any(ConflictException),
  });
  const candidates = async () =>
    (await service.candidates()).filter((p) => p.tierCode === tierCode);
  expect(await candidates()).toHaveLength(1);
  const pending = await db
    .getRepository(PromotionMatch)
    .findOneByOrFail({ tierCode, status: 'pending' });
  await service.cancel(pending.id);
  expect(await candidates()).toHaveLength(3);
  expect(await db.getRepository(Match).countBy({ recordedBy: admin })).toBe(0);
  const next = await service.draw(tierCode);
  const input = {
    whitePlayerId: next.playerBId,
    playedOn: '2026-11-27',
    result: 'A_WIN' as const,
  };
  const finishes = await Promise.allSettled([
    service.complete(next.id, input, admin),
    service.complete(next.id, input, admin),
  ]);
  expect(finishes.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
  await expect(service.cancel(next.id)).rejects.toBeInstanceOf(
    ConflictException,
  );
  const finished = await db
    .getRepository(PromotionMatch)
    .findOneByOrFail({ id: next.id });
  const matches = await db.getRepository(Match).findBy({ recordedBy: admin });
  expect(matches).toHaveLength(1);
  expect(matches[0]).toMatchObject({
    id: finished.matchId,
    whitePlayerId: next.playerBId,
    blackPlayerId: next.playerAId,
    matchType: 'promotion',
    result: 'A_WIN',
  });
  expect(await candidates()).toHaveLength(3);

  const last = await service.draw(tierCode);
  const closing = await Promise.allSettled([
    service.complete(
      last.id,
      { ...input, whitePlayerId: last.playerAId },
      admin,
    ),
    service.cancel(last.id),
  ]);
  expect(
    closing.filter((result) => result.status === 'fulfilled'),
  ).toHaveLength(1);
  expect(closing).toContainEqual({
    status: 'rejected',
    reason: expect.any(ConflictException),
  });
  const closed = await db
    .getRepository(PromotionMatch)
    .findOneByOrFail({ id: last.id });
  expect(await db.getRepository(Match).countBy({ recordedBy: admin })).toBe(
    closed.status === 'completed' ? 2 : 1,
  );
});
