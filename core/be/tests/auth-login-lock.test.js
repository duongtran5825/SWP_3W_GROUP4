import { ERROR_CODES, SETTING_KEYS } from '@scms/shared';
import supertest from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../src/app.js';
import { hashPassword } from '../src/common/utils/password.js';
import { Enums, prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { loginKey } from '../src/modules/auth/login-lock.service.js';

vi.mock('../src/config/db.js', async (importOriginal) => ({
  ...(await importOriginal()),
  prisma: {
    $executeRaw: vi.fn(),
    $queryRaw: vi.fn(),
    $transaction: vi.fn(),
    auditLog: { create: vi.fn() },
    loginThrottle: {
      findUnique: vi.fn(),
      findUniqueOrThrow: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    password_reset_tokens: { findUnique: vi.fn(), updateMany: vi.fn() },
    systemSetting: { findUnique: vi.fn() },
    user: { findFirst: vi.fn(), findUnique: vi.fn(), update: vi.fn() },
  },
}));

const email = 'member@example.com';
const phone = '0901234567';
const password = 'Test@password123';
const wrongPassword = 'incorrect-password';
const newPassword = 'New@password123';
const start = new Date('2026-12-14T02:00:00.000Z');
const lockedUntil = '2026-12-14T02:07:00.000Z';
const member = {
  id: 30,
  email,
  phone,
  emailVerifiedAt: start,
  tokenVersion: 0,
  status: Enums.UserStatus.ACTIVE,
  passwordHash: await hashPassword(password),
};
const memberKey = loginKey(member);
const resetToken = 'a'.repeat(64);
const counters = new Map();
const login = (identifier, credential = password) =>
  supertest(app)
    .post(`${env.API_PREFIX}/auth/login`)
    .send({ email: identifier, password: credential });
const reset = () =>
  supertest(app)
    .post(`${env.API_PREFIX}/auth/password-resets/confirm`)
    .send({ token: resetToken, password: newPassword });

beforeEach(() => {
  vi.resetAllMocks();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(start);
  counters.clear();
  let pending = Promise.resolve();
  let currentMember = { ...member };
  prisma.$transaction.mockImplementation((work) => {
    const result = pending.then(() => work(prisma));
    pending = result.catch(() => {});
    return result;
  });
  prisma.$executeRaw.mockImplementation(async (_sql, key) => {
    if (!counters.has(key)) counters.set(key, { attempts: 0, lockedUntil: null });
  });
  prisma.auditLog.create.mockResolvedValue({ id: 1 });
  prisma.loginThrottle.findUnique.mockImplementation(async ({ where }) => counters.get(where.key));
  prisma.loginThrottle.findUniqueOrThrow.mockImplementation(async ({ where }) =>
    counters.get(where.key),
  );
  prisma.loginThrottle.update.mockImplementation(async ({ where, data }) =>
    counters.set(where.key, data),
  );
  prisma.loginThrottle.updateMany.mockImplementation(async ({ where, data }) => {
    if (counters.has(where.key)) counters.set(where.key, data);
  });
  prisma.systemSetting.findUnique.mockImplementation(async ({ where }) => ({
    value: where.key === SETTING_KEYS.LOGIN_MAX_FAILED_ATTEMPTS ? '2' : '7',
    type: Enums.SettingType.NUMBER,
  }));
  prisma.user.findFirst.mockImplementation(async ({ where }) =>
    where.OR.some((identity) => identity.email === email || identity.phone === phone)
      ? currentMember
      : null,
  );
  prisma.user.findUnique.mockImplementation(async () => currentMember);
  prisma.user.update.mockImplementation(async ({ data }) => {
    currentMember = {
      ...currentMember,
      passwordHash: data.passwordHash,
      tokenVersion: currentMember.tokenVersion + 1,
    };
    return currentMember;
  });
  prisma.password_reset_tokens.findUnique.mockResolvedValue({
    id: 35,
    user_id: member.id,
    used_at: null,
    expires_at: new Date(lockedUntil),
  });
  prisma.password_reset_tokens.updateMany.mockResolvedValue({ count: 1 });
});

afterEach(() => vi.useRealTimers());

describe('S3-02: temporary login lockout', () => {
  it('counts by account across email and phone and keeps the original expiry while locked', async () => {
    expect((await login(email, wrongPassword)).body.code).toBe(ERROR_CODES.INVALID_CREDENTIALS);
    const locked = await login(phone, wrongPassword);
    expect(locked.status).toBe(429);
    expect(locked.body).toMatchObject({
      code: ERROR_CODES.LOGIN_TEMPORARILY_LOCKED,
      details: { lockedUntil },
    });

    vi.setSystemTime(new Date('2026-12-14T02:01:00.000Z'));
    expect((await login(email)).body.details).toEqual({ lockedUntil });
    expect(prisma.loginThrottle.update).toHaveBeenCalledTimes(2);

    vi.setSystemTime(new Date(lockedUntil));
    expect((await login(phone, wrongPassword)).status).toBe(401);
    expect((await login(email)).body.data.accessToken).toEqual(expect.any(String));
    expect(counters.get(memberKey)).toEqual({ attempts: 0, lockedUntil: null });
  });

  it('accumulates simultaneous failed requests and locks at the configured threshold', async () => {
    const results = await Promise.all([login(email, wrongPassword), login(phone, wrongPassword)]);
    expect(results.map(({ status }) => status).sort()).toEqual([401, 429]);
    expect(counters.get(memberKey)).toEqual({ attempts: 2, lockedUntil: new Date(lockedUntil) });
  });

  it('leaves failures for an unknown address indistinguishable in response from a known one', async () => {
    const unknown = 'unknown@example.com';
    for (const attempt of [1, 2]) {
      const known = await login(email, wrongPassword);
      const missing = await login(unknown, wrongPassword);
      expect(missing.status).toBe(known.status);
      expect(missing.body).toEqual(known.body);
      expect(prisma.loginThrottle.update).toHaveBeenCalledTimes(attempt * 2);
    }
  });

  it('clears the active lock when a password reset succeeds', async () => {
    counters.set(memberKey, { attempts: 2, lockedUntil: new Date(lockedUntil) });
    expect((await login(email)).status).toBe(429);
    expect((await reset()).status).toBe(200);
    expect((await login(phone, newPassword)).status).toBe(200);
    expect(counters.get(memberKey)).toEqual({ attempts: 0, lockedUntil: null });
  });

  it('does not count an older attempt after credentials have changed', async () => {
    prisma.user.findUnique.mockResolvedValueOnce({ tokenVersion: member.tokenVersion + 1 });
    expect((await login(email, wrongPassword)).status).toBe(401);
    expect(prisma.loginThrottle.update).not.toHaveBeenCalled();
  });
});
