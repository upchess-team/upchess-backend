import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import { ConflictException } from '@nestjs/common';
import { verify } from '@node-rs/argon2';
import { DataSource, ILike } from 'typeorm';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { validateEnvironment } from '../config/environment.js';
import { createDatabaseOptions } from '../database/database-options.js';
import { CreateTiers1795521496000 } from '../database/migrations/1795521496000-CreateTiers.js';
import { CreateClubSchema1795576020081 } from '../database/migrations/1795576020081-CreateClubSchema.js';
import { AddEmailRegistration1795591938340 } from '../database/migrations/1795591938340-AddEmailRegistration.js';
import { User } from '../users/entities/user.entity.js';
import { AuthService } from './auth.service.js';
import { LocalCredential } from './entities/local-credential.entity.js';

let source: DataSource;
const email = randomUUID() + '@example.com';

beforeAll(async () => {
  const env = validateEnvironment({ ...process.env, NODE_ENV: 'test' });
  source = new DataSource({
    ...createDatabaseOptions(env.DATABASE_URL),
    entities: [User, LocalCredential],
    migrations: [
      CreateTiers1795521496000,
      CreateClubSchema1795576020081,
      AddEmailRegistration1795591938340,
    ],
  });
  await source.initialize();
  await source.runMigrations();
});

afterAll(async () => {
  if (source?.isInitialized) {
    try {
      await source.getRepository(User).delete({ email: ILike(email) });
    } finally {
      await source.destroy();
    }
  }
});

it('같은 이메일의 대소문자를 바꿔 동시에 가입해도 한 회원만 생성된다', async () => {
  const auth = new AuthService(source);
  const password = randomUUID();

  const results = await Promise.allSettled([
    auth.register({ email, password }),
    auth.register({ email: email.toUpperCase(), password }),
  ]);
  const member = await source
    .getRepository(User)
    .findOneByOrFail({ email: ILike(email) });
  expect(member).toMatchObject({ role: 'member', nickname: null });
  expect(
    await source.getRepository(User).countBy({ email: ILike(email) }),
  ).toBe(1);
  expect(results).toEqual(
    expect.arrayContaining([
      { status: 'fulfilled', value: { id: member.id, email: member.email } },
      { status: 'rejected', reason: expect.any(ConflictException) },
    ]),
  );

  const credential = await source.getRepository(LocalCredential).findOneOrFail({
    where: { userId: member.id },
    select: { passwordHash: true },
  });
  expect(await verify(credential.passwordHash, password)).toBe(true);
});
