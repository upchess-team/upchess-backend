import { ConstrainUserRole1795699000000 } from '../database/migrations/1795699000000-ConstrainUserRole.js';
import { CreateRefreshSessions1795690000000 } from '../database/migrations/1795690000000-CreateRefreshSessions.js';
import { RefreshSession } from './entities/refresh-session.entity.js';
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
    entities: [User, LocalCredential, RefreshSession],
    migrations: [
      CreateTiers1795521496000,
      CreateClubSchema1795576020081,
      AddEmailRegistration1795591938340,
      CreateRefreshSessions1795690000000,
      ConstrainUserRole1795699000000,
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

it('30일 비활성 만료를 연장하고 같은 쿠키는 동시에 한 번만 갱신한다', async () => {
  const auth = new AuthService(source, jwt);
  const credentials = {
    email: randomUUID() + '@example.com',
    password: randomUUID(),
  };
  const user = await auth.register(credentials);
  try {
    const first = await auth.login(credentials);
    await source.query(
      "UPDATE refresh_sessions SET expires_at = now() + interval '1 hour' WHERE user_id = $1",
      [user.id],
    );
    const results = await Promise.allSettled([
      auth.refresh(first.refreshToken),
      auth.refresh(first.refreshToken),
    ]);
    expect(
      results.filter((result) => result.status === 'fulfilled'),
    ).toHaveLength(1);
    expect(results).toContainEqual({
      status: 'rejected',
      reason: expect.any(UnauthorizedException),
    });
    const success = results.find((result) => result.status === 'fulfilled');
    if (success?.status !== 'fulfilled') throw new Error('갱신 실패');
    expect(success.value.refreshToken).not.toBe(first.refreshToken);
    expect(jwt.verify(success.value.accessToken).sub).toBe(user.id);
    const [{ expires_at: expiresAt }] = await source.query(
      'SELECT expires_at FROM refresh_sessions WHERE user_id = $1',
      [user.id],
    );
    expect(
      Math.abs(expiresAt.getTime() - Date.now() - 30 * 86400000),
    ).toBeLessThan(5000);
    const other = await auth.login(credentials);
    await auth.logout(first.refreshToken);
    await expect(
      auth.refresh(success.value.refreshToken),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    const active = await auth.refresh(other.refreshToken);
    await source.query(
      'UPDATE refresh_sessions SET expires_at = now() WHERE user_id = $1',
      [user.id],
    );
    await expect(auth.refresh(active.refreshToken)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  } finally {
    await source.getRepository(User).delete(user.id);
  }
});

it('회원 역할은 기본 member이며 admin과 member만 저장할 수 있다', async () => {
  const address = randomUUID() + '@example.com';
  try {
    const [created] = await source.query(
      'INSERT INTO users (email) VALUES ($1) RETURNING role',
      [address],
    );
    expect(created.role).toBe('member');
    const users = source.getRepository(User);
    expect(
      (await users.update({ email: address }, { role: 'admin' })).affected,
    ).toBe(1);
    await expect(
      source.query("UPDATE users SET role = 'other' WHERE email = $1", [
        address,
      ]),
    ).rejects.toMatchObject({
      driverError: { code: '23514', constraint: 'ck_users_role' },
    });
  } finally {
    await source.getRepository(User).delete({ email: address });
  }
});
