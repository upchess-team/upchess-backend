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
import { Match } from './entities/match.entity.js';
import { Player } from '../players/entities/player.entity.js';
import { Tier } from '../tiers/entities/tier.entity.js';
import { User } from '../users/entities/user.entity.js';
import { MatchesService } from './matches.service.js';
import { RankingsService } from '../rankings/rankings.service.js';

const tierCode = randomUUID();
const admin = randomUUID();
const whiteId = randomUUID();
const blackId = randomUUID();
let db: DataSource;
let service: MatchesService;

beforeAll(async () => {
  const env = validateEnvironment({ ...process.env, NODE_ENV: 'test' });
  db = new DataSource({
    ...createDatabaseOptions(env.DATABASE_URL),
    entities: [Tier, User, Player, Match],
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
  await db.getRepository(Player).insert([
    { id: whiteId, name: '백', tierCode, status: 'active' },
    { id: blackId, name: '흑', tierCode, status: 'active' },
  ]);
  service = new MatchesService(db);
});
afterAll(async () => {
  if (!db?.isInitialized) return;
  try {
    await db.getRepository(Match).delete({ recordedBy: admin });
    await db.getRepository(Player).delete({ tierCode });
    await db.getRepository(User).delete(admin);
    await db.getRepository(Tier).delete(tierCode);
  } finally {
    await db.destroy();
  }
});

it('동시 재전송은 한 판으로 집계하고 같은 대국의 다음 판은 별도로 저장한다', async () => {
  const input = {
    requestId: randomUUID(),
    whitePlayerId: whiteId,
    blackPlayerId: blackId,
    playedOn: '2026-11-27',
    result: 'A_WIN' as const,
  };
  const [a, b] = await Promise.all([
    service.record(input, admin),
    service.record(input, admin),
  ]);
  expect(a).toEqual(b);
  const scores = await new RankingsService(db).scores(db.manager);
  expect(scores.find((p) => p.playerId === whiteId)).toMatchObject({
    wins: 1,
    losses: 0,
    draws: 0,
  });
  expect(scores.find((p) => p.playerId === blackId)).toMatchObject({
    wins: 0,
    losses: 1,
    draws: 0,
  });
  const second = await service.record(
    { ...input, requestId: randomUUID() },
    admin,
  );
  expect(second.id).not.toBe(a.id);
  await service.updateResult(a.id, { result: 'DRAW' });
  await db.getRepository(Player).softDelete(whiteId);
  await expect(service.record(input, admin)).resolves.toEqual(a);
  await expect(
    service.record({ ...input, result: 'DRAW' }, admin),
  ).rejects.toBeInstanceOf(ConflictException);
  expect(
    await db.getRepository(Match).findOneByOrFail({ id: a.id }),
  ).toMatchObject({ result: 'DRAW' });
  expect(await db.getRepository(Match).countBy({ recordedBy: admin })).toBe(2);
});
