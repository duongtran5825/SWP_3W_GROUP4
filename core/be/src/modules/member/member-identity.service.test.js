import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PERMISSIONS } from '@scms/shared';

const mocks = vi.hoisted(() => ({ findMany: vi.fn() }));

vi.mock('../../config/db.js', () => ({ prisma: { user: { findMany: mocks.findMany } } }));

const { checkCounterIdentity } = await import('./member-identity.service.js');

describe('checkCounterIdentity', () => {
  beforeEach(() => vi.clearAllMocks());

  it('does not reveal who owns a duplicate contact to callers without member-read permission', async () => {
    mocks.findMany.mockResolvedValue([
      { id: 4, fullName: 'A Member', phone: '0901234567', status: 'ACTIVE' },
    ]);

    await expect(
      checkCounterIdentity({ email: 'used@example.com' }, new Set()),
    ).rejects.toMatchObject({
      message: 'Email hoặc số điện thoại đã được sử dụng',
      details: undefined,
    });
  });

  it('returns duplicate records with the phone number masked to authorized staff', async () => {
    mocks.findMany.mockResolvedValue([
      { id: 4, fullName: 'A Member', phone: '0901234567', status: 'ACTIVE' },
    ]);

    await expect(
      checkCounterIdentity({ phone: '0901234567' }, new Set([PERMISSIONS.MEMBER_READ])),
    ).rejects.toMatchObject({
      message: 'Đã có hồ sơ dùng email hoặc số điện thoại này',
      details: {
        duplicates: [{ id: 4, fullName: 'A Member', status: 'ACTIVE', phone: '*******567' }],
      },
    });
  });
});
