import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  findMany: vi.fn(),
  count: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock('@scms/shared', () => ({
  PERMISSIONS: {
    CLASS_READ_ALL: 'class.read_all',
    SCHEDULE_VIEW_TEACHING: 'schedule.view_teaching',
  },
}));

vi.mock('../../config/db.js', () => ({
  Enums: {
    ClassStatus: { OPEN: 'OPEN', CANCELLED: 'CANCELLED' },
    SessionStatus: { SCHEDULED: 'SCHEDULED', CANCELLED: 'CANCELLED' },
    EnrollmentStatus: { BOOKED: 'BOOKED' },
  },
  prisma: {
    gymClass: { findMany: mocks.findMany, count: mocks.count },
    $transaction: mocks.transaction,
  },
}));

const { list } = await import('./class-read.service.js');
const { listClassSchema } = await import('./class.validation.js');

describe('open class list', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.transaction.mockImplementation((queries) => Promise.all(queries));
  });

  it('returns only open classes inside the registration window', async () => {
    mocks.findMany.mockResolvedValue([
      {
        id: 9,
        name: 'Yoga cơ bản',
        capacity: 20,
        price: 300000,
        startsOn: new Date('2026-12-10T00:00:00.000Z'),
        endsOn: new Date('2027-01-10T00:00:00.000Z'),
        subject: { id: 1, name: 'Yoga' },
        room: { id: 2, name: 'Studio A' },
        coach: { id: 5, fullName: 'Nguyễn An' },
        sessions: [],
        _count: { enrollments: 5 },
      },
    ]);
    mocks.count.mockResolvedValue(1);

    const query = listClassSchema.query.parse({
      page: '1',
      pageSize: '10',
      scope: 'open',
      search: '  Yoga  ',
    });
    const result = await list(query, {
      user: { id: 15 },
      permissions: new Set(['class.read']),
    });

    expect(mocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          AND: [
            expect.objectContaining({
              status: 'OPEN',
              registrationStartAt: { lte: expect.any(Date) },
              registrationEndAt: { gt: expect.any(Date) },
            }),
            { name: { contains: 'Yoga' } },
          ],
        },
        skip: 0,
        take: 10,
      }),
    );
    expect(result.meta).toEqual({
      page: 1,
      pageSize: 10,
      total: 1,
      totalPages: 1,
    });
    expect(result.data[0]).toEqual(
      expect.objectContaining({
        id: 9,
        seatsRemaining: 15,
        enrolledCount: 5,
      }),
    );
  });

  it('applies filters and pagination to open class queries', async () => {
    mocks.findMany.mockResolvedValue([]);
    mocks.count.mockResolvedValue(0);

    const query = listClassSchema.query.parse({
      page: '2',
      pageSize: '5',
      scope: 'open',
      subjectId: '3',
      coachId: '7',
      paidOnly: 'true',
      date: '2026-12-12',
    });
    await list(query, { user: { id: 15 }, permissions: new Set(['class.read']) });

    expect(mocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        skip: 5,
        take: 5,
        where: {
          AND: [
            expect.objectContaining({ status: 'OPEN' }),
            {
              price: { gt: 0 },
              subjectId: 3,
              coachId: 7,
              sessions: {
                some: {
                  startAt: expect.objectContaining({
                    gte: expect.any(Date),
                    lt: expect.any(Date),
                  }),
                  status: { not: 'CANCELLED' },
                },
              },
            },
          ],
        },
      }),
    );
  });
});
