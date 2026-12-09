import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ transaction: vi.fn(), findMany: vi.fn(), count: vi.fn() }));

vi.mock('../../config/db.js', () => ({
  Enums: { UserStatus: { ACTIVE: 'ACTIVE' } },
  prisma: {
    $transaction: mocks.transaction,
    user: { findMany: mocks.findMany, count: mocks.count },
  },
}));

const { listCoaches } = await import('./coach-directory.service.js');

describe('coach directory privacy', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.transaction.mockImplementation((queries) => Promise.all(queries));
  });

  it('does not expose contact fields when the coach has not opted in', async () => {
    mocks.findMany.mockResolvedValue([
      {
        id: 12,
        fullName: 'HLV Demo',
        coachProfile: {
          bio: 'Giới thiệu',
          experienceYears: 4,
          publicEmail: 'private@example.test',
          publicPhone: '0901234567',
          zalo: '0901234567',
          showContact: false,
        },
        coachSubjects: [{ subject: { id: 2, name: 'Yoga' } }],
      },
    ]);
    mocks.count.mockResolvedValue(1);

    const result = await listCoaches({ page: 1, pageSize: 10 });

    expect(result.items[0].profile).toEqual({
      bio: 'Giới thiệu',
      experienceYears: 4,
      certifications: [],
      showContact: false,
      avatarAvailable: false,
    });
    expect(JSON.stringify(result)).not.toContain('private@example.test');
    expect(JSON.stringify(result)).not.toContain('0901234567');
  });
});
