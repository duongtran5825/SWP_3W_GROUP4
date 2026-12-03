import { describe, expect, it, vi } from 'vitest';
import { VALIDATION } from '../../constants/index.js';

vi.mock('../../config/db.js', () => ({
  Enums: { NotificationKind: { CLASS_CHANGED: 'CLASS_CHANGED' } },
}));

const { markNotificationsReadSchema, notificationListSchema } = await import(
  './notification.validation.js'
);

describe('notification validation', () => {
  it('parses pagination and notification filters', () => {
    const result = notificationListSchema.query.safeParse({
      page: '2',
      pageSize: '5',
      kind: 'CLASS_CHANGED',
      readStatus: 'UNREAD',
    });

    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({
      page: 2,
      pageSize: 5,
      kind: 'CLASS_CHANGED',
      readStatus: 'UNREAD',
    });
  });

  it('rejects invalid filters and batches larger than the configured maximum', () => {
    expect(
      notificationListSchema.query.safeParse({ readStatus: 'UNKNOWN' }).success,
    ).toBe(false);
    expect(
      markNotificationsReadSchema.body.safeParse({
        ids: Array.from({ length: VALIDATION.NOTIFICATION_IDS_MAX + 1 }, (_, index) => index + 1),
      }).success,
    ).toBe(false);
  });
});
