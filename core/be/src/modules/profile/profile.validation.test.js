import { afterEach, describe, expect, it, vi } from 'vitest';
import { coachBody, memberBody } from './profile.validation.js';

afterEach(() => vi.useRealTimers());

describe('profile validation', () => {
  it('đầu ngày Việt Nam vẫn nhận ngày hôm nay dù UTC còn ở ngày trước', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-28T17:30:00Z'));
    expect(memberBody.safeParse({ birthDate: '2026-10-29' }).success).toBe(true);
    expect(memberBody.safeParse({ birthDate: '2026-10-30' }).success).toBe(false);
    expect(memberBody.safeParse({ birthDate: null }).success).toBe(true);
  });

  it('từ chối body rỗng hoặc field không hợp lệ cho hồ sơ HLV và hội viên', () => {
    expect(coachBody.safeParse({}).success).toBe(false);
    expect(coachBody.safeParse({ userId: 99 }).success).toBe(false);
    expect(coachBody.safeParse({ bio: 'HLV yoga', experienceYears: 3 }).success).toBe(true);
    expect(memberBody.safeParse({ emergencyPhone: '123' }).success).toBe(false);
    expect(memberBody.safeParse({ emergencyPhone: '0912345678' }).success).toBe(true);
  });
});
