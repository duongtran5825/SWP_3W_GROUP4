import { describe, expect, it } from 'vitest';
import { env } from './env';
import { USER_STATUS_META } from '@/constants';
import { ENROLLMENT_STATUS_META } from '@/constants/classes';

describe('System Localization and Naming Consistency (S3-51 UI Flow 1)', () => {
  it('defines application name and branding defaults', () => {
    expect(env.APP_NAME).toBeDefined();
    expect(typeof env.APP_NAME).toBe('string');
  });

  it('provides Vietnamese labels for user account statuses', () => {
    expect(USER_STATUS_META.ACTIVE.label).toBe('Hoạt động');
    expect(USER_STATUS_META.INACTIVE.label).toBe('Đã khóa');
  });

  it('provides Vietnamese labels for course enrollment statuses', () => {
    expect(ENROLLMENT_STATUS_META.BOOKED.label).toBe('Đã đăng ký');
    expect(ENROLLMENT_STATUS_META.PENDING_PAYMENT.label).toBe('Giữ chỗ, chờ thanh toán');
  });
});
