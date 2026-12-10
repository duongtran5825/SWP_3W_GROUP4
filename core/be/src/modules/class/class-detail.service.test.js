import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PERMISSIONS } from '@scms/shared';

const mocks = vi.hoisted(() => ({
  findClass: vi.fn(),
  findEnrollment: vi.fn(),
  findEvents: vi.fn(),
  toClassView: vi.fn((item) => ({ id: item.id, name: item.name })),
}));

vi.mock('../../config/db.js', () => ({
  Enums: {
    ClassStatus: { OPEN: 'OPEN', CLOSED: 'CLOSED' },
    SessionStatus: { CANCELLED: 'CANCELLED' },
    EnrollmentStatus: { BOOKED: 'BOOKED' },
  },
  prisma: {
    gymClass: { findUnique: mocks.findClass },
    classEnrollment: { findUnique: mocks.findEnrollment },
    classEvent: { findMany: mocks.findEvents },
  },
}));

vi.mock('./class.mapper.js', () => ({
  CLASS_INCLUDE: {},
  PUBLIC_PERSON: {},
  toClassView: mocks.toClassView,
}));

const { getById } = await import('./class-read.service.js');

describe('class detail access', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns details and change events to a manager', async () => {
    const item = { id: 7, name: 'Yoga', status: 'CLOSED', sessions: [] };
    const events = [{ id: 80, kind: 'CLASS_CHANGED' }];
    mocks.findClass.mockResolvedValue(item);
    mocks.findEnrollment.mockResolvedValue(null);
    mocks.findEvents.mockResolvedValue(events);

    const result = await getById(7, {
      user: { id: 2 },
      permissions: new Set([PERMISSIONS.CLASS_READ_ALL]),
    });

    expect(result).toEqual({ id: 7, name: 'Yoga', events });
    expect(mocks.findEnrollment).toHaveBeenCalledWith({
      where: { classId_memberId: { classId: 7, memberId: 2 } },
    });
  });

  it('does not disclose a closed class to an unrelated member', async () => {
    mocks.findClass.mockResolvedValue({ id: 7, name: 'Yoga', status: 'CLOSED', sessions: [] });
    mocks.findEnrollment.mockResolvedValue(null);

    await expect(getById(7, { user: { id: 9 }, permissions: new Set() })).rejects.toMatchObject({
      statusCode: 403,
    });
    expect(mocks.findEvents).not.toHaveBeenCalled();
  });

  it('lets an enrolled member with schedule-only permission open their class', async () => {
    mocks.findClass.mockResolvedValue({ id: 7, name: 'Yoga', status: 'CLOSED', sessions: [] });
    mocks.findEnrollment.mockResolvedValue({ id: 1 });
    mocks.findEvents.mockResolvedValue([]);

    await expect(
      getById(7, {
        user: { id: 9 },
        permissions: new Set([PERMISSIONS.SCHEDULE_VIEW_OWN, PERMISSIONS.SCHEDULE_VIEW_TEACHING]),
      }),
    ).resolves.toMatchObject({ id: 7 });
  });

  it('does not let schedule-only permission open an unrelated public class by ID', async () => {
    mocks.findClass.mockResolvedValue({ id: 7, name: 'Yoga', status: 'OPEN', sessions: [] });
    mocks.findEnrollment.mockResolvedValue(null);

    await expect(
      getById(7, {
        user: { id: 9 },
        permissions: new Set([PERMISSIONS.SCHEDULE_VIEW_OWN]),
      }),
    ).rejects.toMatchObject({ statusCode: 403 });
    expect(mocks.findEvents).not.toHaveBeenCalled();
  });

  it('returns not found for an unknown class', async () => {
    mocks.findClass.mockResolvedValue(null);

    await expect(
      getById(999, { user: { id: 2 }, permissions: new Set([PERMISSIONS.CLASS_READ_ALL]) }),
    ).rejects.toMatchObject({ statusCode: 404 });
    expect(mocks.findEnrollment).not.toHaveBeenCalled();
  });
});
