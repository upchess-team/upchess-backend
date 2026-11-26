import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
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
const jwt = new JwtService({
  secret: randomUUID(),
  signOptions: { expiresIn: '15m' },
});
const loginEmail = randomUUID() + '@example.com';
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
      await source
        .getRepository(User)
        .delete([{ email: ILike(email) }, { email: loginEmail }]);
    } finally {
      await source.destroy();
    }
  }
});

it('같은 이메일의 대소문자를 바꿔 동시에 가입해도 한 회원만 생성된다', async () => {
  const auth = new AuthService(source, jwt);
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

it('이메일 대소문자가 달라도 올바른 비밀번호를 제시한 회원에게만 토큰을 발급한다', async () => {
  const auth = new AuthService(source, jwt);
  const password = randomUUID();
  const user = await auth.register({ email: loginEmail, password });
  const { accessToken } = await auth.login({
    email: loginEmail.toUpperCase(),
    password,
  });
  expect(jwt.verify(accessToken)).toMatchObject({ sub: user.id });
  for (const email of [loginEmail, randomUUID() + '@example.com']) {
    await expect(
      auth.login({ email, password: '다른 비밀번호' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  }
});
