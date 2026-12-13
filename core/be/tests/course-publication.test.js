import { PERMISSIONS as P } from '@scms/shared';
import supertest from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../src/app.js';
import { signAccessToken } from '../src/common/utils/jwt.js';
import { Enums, prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { invalidateRoleCache } from '../src/modules/permission/permission.service.js';

vi.mock('../src/config/db.js', async (importOriginal) => ({
  ...(await importOriginal()),
  prisma: {
    $transaction: vi.fn(),
    $queryRaw: vi.fn(),
    attendance: { findMany: vi.fn() },
    auditLog: { create: vi.fn() },
    classEnrollment: { findMany: vi.fn() },
    classEvent: { create: vi.fn() },
    classSession: { findMany: vi.fn() },
    courseSummary: { findUnique: vi.fn(), update: vi.fn() },
    courseSummaryItem: { findFirst: vi.fn(), update: vi.fn() },
    rolePermission: { findMany: vi.fn() },
    systemSetting: { findUnique: vi.fn() },
    user: { findUnique: vi.fn() },
  },
}));

const coach = { id: 4, roleId: 2, status: Enums.UserStatus.ACTIVE, tokenVersion: 0 };
const otherCoach = { ...coach, id: 5 };
const manager = { ...coach, id: 6, roleId: 3 };
const member = { ...coach, id: 8, roleId: 4 };
const classId = 21;
const itemId = 31;
const draft = {
  id: 11,
  classId,
  coachId: coach.id,
  revision: 0,
  status: Enums.CourseSummaryStatus.DRAFT,
  gymClass: { name: 'Yoga', status: Enums.ClassStatus.COMPLETED },
  items: [
    {
      id: itemId,
      memberId: member.id,
      result: Enums.CourseResult.NOT_PASSED,
      progress: 3,
      comment: 'Cần tập thêm',
    },
  ],
};
const request = (method, path, actor) =>
  supertest(app)
    [method](`${env.API_PREFIX}${path}`)
    .set('Authorization', `Bearer ${signAccessToken({ sub: actor.id })}`);
const publish = (actor, body = {}) =>
  request('post', `/classes/${classId}/summary/publish`, actor).send(body);
const reopen = (actor, reason) =>
  request('post', `/classes/${classId}/summary/reopen`, actor).send({ reason });
let summary;

beforeEach(() => {
  vi.resetAllMocks();
  invalidateRoleCache();
  summary = { ...draft };
  prisma.$transaction.mockImplementation((work) => work(prisma));
  prisma.user.findUnique.mockImplementation(({ where }) =>
    [coach, otherCoach, manager, member].find(({ id }) => id === where.id),
  );
  prisma.rolePermission.findMany.mockImplementation(({ where }) => [
    {
      permission: {
        code: {
          2: P.COURSE_SUMMARY_MANAGE_ASSIGNED,
          3: P.COURSE_SUMMARY_REOPEN,
          4: P.COURSE_SUMMARY_READ_OWN,
        }[where.roleId],
      },
    },
  ]);
  prisma.courseSummary.findUnique.mockImplementation(async () => summary);
  prisma.courseSummary.update.mockImplementation(async ({ data }) => {
    const { revision, ...patch } = data;
    summary = { ...summary, ...patch, revision: summary.revision + (revision?.increment ?? 0) };
    return summary;
  });
  const enrolledAt = new Date('2025-10-01');
  prisma.classEnrollment.findMany.mockResolvedValue([{ memberId: member.id, enrolledAt }]);
  prisma.classSession.findMany.mockResolvedValue([
    { id: 40, startAt: enrolledAt, status: Enums.SessionStatus.COMPLETED },
  ]);
  prisma.attendance.findMany.mockResolvedValue([]);
});

describe('S3-07: công bố và mở lại tổng kết', () => {
  it('từ chối HLV ngoài phạm vi, bản nháp không có học viên và khóa chưa hoàn thành', async () => {
    expect((await publish(otherCoach)).status).toBe(403);
    summary = { ...draft, items: [] };
    expect((await publish(coach)).status).toBe(422);
    summary = { ...draft, gymClass: { ...draft.gymClass, status: Enums.ClassStatus.OPEN } };
    expect((await publish(coach)).status).toBe(409);
    expect(prisma.courseSummary.update).not.toHaveBeenCalled();
    expect(prisma.classEvent.create).not.toHaveBeenCalled();
  });

  it('xác nhận thiếu điểm danh, khóa snapshot, rồi mở lại và công bố revision mới', async () => {
    expect((await publish(coach)).body.details).toEqual({ missingItemIds: [itemId] });
    expect(prisma.courseSummaryItem.update).not.toHaveBeenCalled();

    const acknowledged = { acknowledgeMissingAttendance: true };
    const first = await publish(coach, acknowledged);
    expect(first.status).toBe(200);
    expect(first.body.data).toMatchObject({
      status: Enums.CourseSummaryStatus.PUBLISHED,
      revision: 1,
    });
    expect(prisma.courseSummaryItem.update).toHaveBeenLastCalledWith({
      where: { id: itemId },
      data: { attendanceSnapshot: expect.objectContaining({ missing: 1, percent: 0 }) },
    });
    expect((await reopen(coach, 'Cần sửa')).status).toBe(403);
    expect((await reopen(manager, '   ')).status).toBe(400);
    expect((await reopen(manager, 'Cần cập nhật điểm danh')).body.data.status).toBe(
      Enums.CourseSummaryStatus.DRAFT,
    );
    expect((await request('get', `/me/course-results/${itemId}/pdf`, member)).status).toBe(404);
    expect(prisma.courseSummaryItem.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: itemId,
          memberId: member.id,
          summary: { status: Enums.CourseSummaryStatus.PUBLISHED },
        },
      }),
    );

    prisma.attendance.findMany.mockResolvedValue([
      { memberId: member.id, sessionId: 40, status: Enums.AttendanceStatus.PRESENT },
    ]);
    const republished = await publish(coach);
    expect(republished.body.data.revision).toBe(2);
    expect(prisma.courseSummaryItem.update).toHaveBeenLastCalledWith({
      where: { id: itemId },
      data: { attendanceSnapshot: expect.objectContaining({ missing: 0, percent: 100 }) },
    });
    expect(prisma.classEvent.create.mock.calls.map(([arg]) => arg.data.changes.revision)).toEqual([
      1, 2,
    ]);
  });
});
