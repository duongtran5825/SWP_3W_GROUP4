import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  patch: vi.fn(),
}));

vi.mock('./http', () => ({ http: { get: mocks.get, patch: mocks.patch } }));

const { listNotifications, markNotificationRead, markNotificationsRead } =
  await import('./notification.service');

describe('notificationService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls GET /notifications with pagination and readStatus filters', async () => {
    mocks.get.mockResolvedValue({ data: [], meta: { unreadCount: 0 } });

    await listNotifications({ page: 1, pageSize: 10, readStatus: 'UNREAD' });

    expect(mocks.get).toHaveBeenCalledWith('/notifications', {
      params: { page: 1, pageSize: 10, readStatus: 'UNREAD' },
    });
  });

  it('calls PATCH /notifications/:id/read for a single notification', async () => {
    mocks.patch.mockResolvedValue({ data: { id: 5 } });

    await markNotificationRead(5);

    expect(mocks.patch).toHaveBeenCalledWith('/notifications/5/read');
  });

  it('calls PATCH /notifications/read with ids array for bulk mark read', async () => {
    mocks.patch.mockResolvedValue({ data: [{ id: 1 }, { id: 2 }] });

    await markNotificationsRead([1, 2]);

    expect(mocks.patch).toHaveBeenCalledWith('/notifications/read', { ids: [1, 2] });
  });
});
