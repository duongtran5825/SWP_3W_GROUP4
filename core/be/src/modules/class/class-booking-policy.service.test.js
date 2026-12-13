import { SETTING_KEYS as K } from '@scms/shared';
import { describe, expect, it, vi } from 'vitest';
import { cancellationPolicy, getBookingActions } from './class-booking-policy.service.js';

vi.mock('../setting/setting.service.js', () => ({
  getValue: async (key) =>
    ({
      [K.CLASS_CANCEL_MIN_HOURS_BEFORE]: 12,
      [K.CLASS_NO_SHOW_LIMIT]: 3,
      [K.CLASS_NO_SHOW_WINDOW_DAYS]: 30,
      [K.CLASS_NO_SHOW_BLOCK_DAYS]: 7,
    })[key],
}));
const now = new Date('2026-10-06T00:00:00Z');
const enrollment = { status: 'BOOKED' };
const session = (value) => ({ status: 'SCHEDULED', startAt: new Date(value) });
describe('BR-2.5: hạn huỷ do server đánh giá', () => {
  it('TC-F2-P01: cho phép đúng N giờ, từ chối khi thiếu một millisecond', () => {
    const input = { enrollment, hours: 12, sessions: [session('2026-10-06T12:00:00Z')] };
    expect(cancellationPolicy(input, now).canCancel).toBe(true);
    expect(cancellationPolicy(input, new Date(now.getTime() + 1)).canCancel).toBe(false);
  });
  it('TC-F2-P02: ngoại lệ đổi lịch chỉ trước buổi xung đột, không tại/sau mốc đó', () => {
    const input = {
      enrollment,
      hours: 12,
      sessions: [session('2026-10-06T01:00:00Z')],
      exceptionUntil: new Date('2026-10-06T01:00:00Z'),
    };
    expect(cancellationPolicy(input, now).canCancel).toBe(true);
    expect(cancellationPolicy(input, input.exceptionUntil).canCancel).toBe(false);
  });
  it('TC-F2-P03: không huỷ booking không tồn tại/đã huỷ hoặc lớp hết buổi', () => {
    expect(cancellationPolicy({ enrollment: null, hours: 12, sessions: [] }, now).canCancel).toBe(
      false,
    );
    expect(
      cancellationPolicy(
        {
          enrollment: { status: 'CANCELLED' },
          hours: 0,
          sessions: [session('2026-10-06T12:00:00Z')],
        },
        now,
      ).canCancel,
    ).toBe(false);
  });
});

it('chặn đặt lớp và vào hàng chờ ngay khi buổi vắng cuối vừa kết thúc', async () => {
  const member = { id: 27, status: 'ACTIVE', bookingBlockedUntil: null };
  const db = {
    classEnrollment: {
      findUnique: vi.fn().mockResolvedValue(null),
      findMany: vi.fn().mockResolvedValue([]),
      count: vi.fn().mockResolvedValue(0),
    },
    classWaitlist: { count: vi.fn().mockResolvedValue(0) },
    user: { findUnique: vi.fn().mockResolvedValue(member) },
    attendance: {
      findMany: vi
        .fn()
        .mockResolvedValue(
          ['2026-10-06', '2026-10-05', '2026-10-04'].map((date) => ({
            session: { endAt: new Date(date) },
          })),
        ),
    },
  };
  const item = {
    id: 10,
    status: 'OPEN',
    capacity: 1,
    _count: { enrollments: 1 },
    registrationStartAt: new Date('2026-10-01'),
    registrationEndAt: new Date('2026-10-08'),
    sessions: [session('2026-10-07T00:00:00Z')],
  };
  const actions = await getBookingActions(db, item, member.id, now);
  expect(actions).toMatchObject({
    canEnroll: false,
    canJoinWaitlist: false,
    bookingBlockedUntil: new Date('2026-10-13'),
  });
  expect(actions.enrollReason).toMatch(/^Tạm chặn đăng ký/u);
});
