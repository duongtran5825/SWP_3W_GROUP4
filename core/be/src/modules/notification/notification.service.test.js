import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  notification: {
    count: vi.fn(),
    findFirst: vi.fn(),
    findMany: vi.fn(),
    updateMany: vi.fn(),
  },
  transaction: vi.fn(),
}));

vi.mock('../../config/db.js', () => ({
  prisma: {
    notification: mocks.notification,
    $transaction: mocks.transaction,
  },
}));

const { listForUser, markManyRead, markRead } = await import('./notification.service.js');

describe('notification service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.transaction.mockImplementation((queries) => Promise.all(queries));
  });

  it('lists only the authenticated user notifications with pagination and unread count', async () => {
    const items = [{ id: 8, title: 'Recent' }];
    mocks.notification.findMany.mockResolvedValue(items);
    mocks.notification.count.mockResolvedValueOnce(3).mockResolvedValueOnce(4);

    const result = await listForUser(12, {
      page: 2,
      pageSize: 5,
      kind: 'CLASS_CHANGED',
      readStatus: 'UNREAD',
    });

    expect(mocks.notification.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: 12, kind: 'CLASS_CHANGED', readAt: null },
        skip: 5,
        take: 5,
      }),
    );
    expect(result).toEqual({
      items,
      meta: { page: 2, pageSize: 5, total: 3, totalPages: 1, unreadCount: 4 },
    });
  });

  it('marks a notification read only for its owner', async () => {
    mocks.notification.updateMany.mockResolvedValue({ count: 0 });
    mocks.notification.findFirst.mockResolvedValue(null);

    await expect(markRead(5, 12)).rejects.toMatchObject({ statusCode: 404 });
    expect(mocks.notification.updateMany).toHaveBeenCalledWith({
      where: { id: 5, userId: 12, readAt: null },
      data: { readAt: expect.any(Date) },
    });
  });

  it('keeps the existing read timestamp when marking an already-read notification', async () => {
    const notification = { id: 5, readAt: new Date('2026-12-01T10:00:00.000Z') };
    mocks.notification.updateMany.mockResolvedValue({ count: 0 });
    mocks.notification.findFirst.mockResolvedValue(notification);

    await expect(markRead(5, 12)).resolves.toBe(notification);
    expect(mocks.notification.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 5, userId: 12, readAt: null } }),
    );
  });

  it('deduplicates IDs and updates only notifications owned by the user', async () => {
    const updatedItems = [{ id: 2 }, { id: 1 }];
    mocks.notification.findMany
      .mockResolvedValueOnce([{ id: 1 }, { id: 2 }])
      .mockResolvedValueOnce(updatedItems);
    mocks.notification.updateMany.mockResolvedValue({ count: 2 });

    const result = await markManyRead([1, 1, 2], 12);

    expect(result).toBe(updatedItems);
    expect(mocks.notification.updateMany).toHaveBeenCalledWith({
      where: { id: { in: [1, 2] }, userId: 12, readAt: null },
      data: { readAt: expect.any(Date) },
    });
  });

  it('rejects a bulk read request containing another user notification', async () => {
    mocks.notification.findMany.mockResolvedValueOnce([{ id: 1 }]);

    await expect(markManyRead([1, 2], 12)).rejects.toMatchObject({ statusCode: 404 });
    expect(mocks.notification.updateMany).not.toHaveBeenCalled();
  });
});
