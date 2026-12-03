import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ heldSeats: vi.fn() }));

vi.mock('../../config/db.js', () => ({
  Enums: { ClassStatus: { OPEN: 'OPEN', CLOSED: 'CLOSED', CANCELLED: 'CANCELLED' } },
}));
vi.mock('./class-member-eligibility.service.js', () => ({ heldSeats: mocks.heldSeats }));

const { assertCapacityAvailable, assertClassEditable } =
  await import('./class-edit-policy.service.js');

describe('class edit policy', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('prevents reducing capacity below booked and held seats', async () => {
    mocks.heldSeats.mockResolvedValue(2);
    const item = { id: 8, status: 'OPEN', _count: { enrollments: 3 } };

    await expect(assertCapacityAvailable({}, item, 4)).rejects.toThrow(
      'Sức chứa không thể thấp hơn số chỗ đã đăng ký hoặc đang giữ',
    );
    await expect(assertCapacityAvailable({}, item, 5)).resolves.toBeUndefined();
  });

  it('rejects classes that are cancelled or completed', () => {
    expect(() => assertClassEditable({ status: 'CANCELLED' })).toThrow(
      'Không thể sửa lớp đã huỷ hoặc hoàn tất',
    );
  });
});
