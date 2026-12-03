import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  findMany: vi.fn(),
  count: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock('../../config/db.js', () => ({
  prisma: {
    room: { findMany: mocks.findMany, count: mocks.count },
    $transaction: mocks.transaction,
  },
}));

const { list } = await import('./room.service.js');
const { listRoomsSchema } = await import('./room.validation.js');

describe('room list', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.transaction.mockImplementation((queries) => Promise.all(queries));
  });

  it('filters by name and inactive status, includes room type, and paginates', async () => {
    const query = listRoomsSchema.query.parse({
      page: '2',
      pageSize: '5',
      search: '  Yoga  ',
      isActive: 'false',
    });
    const rooms = [{ id: 8, name: 'Yoga', roomType: { id: 2, name: 'Studio' } }];
    mocks.findMany.mockResolvedValue(rooms);
    mocks.count.mockResolvedValue(6);

    const result = await list(query);

    expect(mocks.findMany).toHaveBeenCalledWith({
      where: { isActive: false, name: { contains: 'Yoga' } },
      include: {
        roomType: {
          select: {
            id: true,
            name: true,
            isSelfTrainingArea: true,
            subjects: { select: { subjectId: true } },
          },
        },
      },
      orderBy: { id: 'desc' },
      skip: 5,
      take: 5,
    });
    expect(mocks.count).toHaveBeenCalledWith({
      where: { isActive: false, name: { contains: 'Yoga' } },
    });
    expect(result).toEqual({
      items: rooms,
      meta: { page: 2, pageSize: 5, total: 6, totalPages: 2 },
    });
  });

  it('uses pagination defaults and returns an empty result without filters', async () => {
    mocks.findMany.mockResolvedValue([]);
    mocks.count.mockResolvedValue(0);

    const query = listRoomsSchema.query.parse({});
    const result = await list(query);

    expect(mocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: {}, skip: 0, take: 10 }),
    );
    expect(result).toEqual({
      items: [],
      meta: { page: 1, pageSize: 10, total: 0, totalPages: 0 },
    });
  });

  it('rejects invalid activity filters', () => {
    expect(() => listRoomsSchema.query.parse({ isActive: 'yes' })).toThrow();
  });
});
