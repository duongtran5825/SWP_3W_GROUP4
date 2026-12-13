import { PERMISSIONS as P } from '@scms/shared';
import ExcelJS from 'exceljs';
import supertest from 'supertest';
import { beforeEach, expect, it, vi } from 'vitest';
import { app } from '../src/app.js';
import { signAccessToken } from '../src/common/utils/jwt.js';
import { Enums, prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { invalidateRoleCache } from '../src/modules/permission/permission.service.js';

vi.mock('../src/config/db.js', async (importOriginal) => ({
  ...(await importOriginal()),
  prisma: {
    $transaction: vi.fn(),
    attendance: { findMany: vi.fn() },
    classEnrollment: { findMany: vi.fn() },
    classSession: { findMany: vi.fn() },
    courseSummary: { findMany: vi.fn() },
    rolePermission: { findMany: vi.fn() },
    user: { findUnique: vi.fn() },
  },
}));

const { AttendanceStatus, CourseResult, CourseSummaryStatus, SessionStatus } = Enums;
const manager = { id: 2, roleId: 1, status: Enums.UserStatus.ACTIVE, tokenVersion: 0 };
const filter = { from: '2026-06-01', to: '2026-06-30', coachId: 11, subjectId: 5 };
const getReport = (suffix = '', query = filter) =>
  supertest(app)
    .get(`${env.API_PREFIX}/reports/course-summaries${suffix}`)
    .set('Authorization', `Bearer ${signAccessToken({ sub: manager.id })}`)
    .query(query);

const createSummary = (id, status, attendanceSnapshot) => ({
  id,
  classId: id + 100,
  status,
  deadlineAt: new Date('2026-06-30T17:00:00Z'),
  coach: { id: 11, fullName: 'HLV kiểm thử' },
  gymClass: {
    name: `Khóa ${id}`,
    subject: { name: 'Yoga' },
    createdAt: new Date('2026-06-01T02:00:00Z'),
    courseRatings: [{ courseStars: 5, coachStars: 4 }],
  },
  items: [{ id, memberId: 7, result: CourseResult.PASS, attendanceSnapshot }],
});
const published = createSummary(3, CourseSummaryStatus.PUBLISHED, { percent: 0 });
const legacy = createSummary(2, CourseSummaryStatus.PUBLISHED, null);
const reopened = createSummary(1, CourseSummaryStatus.DRAFT, { percent: 90 });

beforeEach(() => {
  vi.resetAllMocks();
  invalidateRoleCache();
  prisma.$transaction.mockImplementation((work) => work(prisma));
  prisma.user.findUnique.mockResolvedValue(manager);
  prisma.rolePermission.findMany.mockResolvedValue([
    { permission: { code: P.COURSE_SUMMARY_VIEW_ALL } },
  ]);
  prisma.courseSummary.findMany.mockResolvedValue([published, legacy, reopened]);
  prisma.classSession.findMany.mockResolvedValue(
    [1, 2, 3].map((id) => ({
      id,
      startAt: new Date(`2026-06-0${id}T02:00:00Z`),
      status: SessionStatus.COMPLETED,
    })),
  );
  prisma.attendance.findMany.mockResolvedValue([
    { memberId: 7, sessionId: 1, status: AttendanceStatus.PRESENT },
    { memberId: 7, sessionId: 2, status: AttendanceStatus.EXCUSED },
  ]);
  prisma.classEnrollment.findMany.mockResolvedValue([]);
});

it('S3-08: lọc theo buổi cuối không hủy và phân biệt snapshot với chuyên cần hiện hành', async () => {
  const response = await getReport();
  expect(response.status).toBe(200);
  const data = response.body.data;
  expect(data).toMatchObject({ total: 3, published: 2, completionPercent: (2 / 3) * 100 });
  expect(data.items).toMatchObject([
    { id: 3, submitted: true, overdue: false, attendancePercent: 0 },
    { id: 2, submitted: true, overdue: false, attendancePercent: 50 },
    { id: 1, submitted: false, overdue: true, attendancePercent: 50, passPercent: 100 },
  ]);
  expect(prisma.classSession.findMany.mock.calls.map(([args]) => args.where.classId)).toEqual([
    102, 101,
  ]);
  expect(prisma.courseSummary.findMany).toHaveBeenCalledWith(
    expect.objectContaining({
      where: {
        coachId: 11,
        gymClass: {
          subjectId: 5,
          sessions: {
            some: {
              status: { not: SessionStatus.CANCELLED },
              endAt: {
                gte: new Date('2026-05-31T17:00:00Z'),
                lt: new Date('2026-06-30T17:00:00Z'),
              },
            },
            none: {
              status: { not: SessionStatus.CANCELLED },
              endAt: { gte: new Date('2026-06-30T17:00:00Z') },
            },
          },
        },
      },
    }),
  );
});

it('S3-08: file Excel khớp chỉ số của API', async () => {
  const response = await getReport('/export')
    .buffer(true)
    .parse((res, done) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => done(null, Buffer.concat(chunks)));
      res.on('error', done);
    });
  expect(response.status).toBe(200);
  expect(response.headers['content-type']).toContain('spreadsheetml.sheet');
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(response.body);
  const detail = workbook.getWorksheet(1);
  expect(detail.getCell('H2').value).toBe(0);
  expect(detail.getCell('H3').value).toBe(50);
  expect(detail.getCell('E4').value).toBe(true);
  const overview = workbook.getWorksheet('Tình trạng công bố');
  expect(overview.getCell('B3').value).toBe(3);
  expect(overview.getCell('B4').value).toBe(2);
  expect(overview.getCell('B5').value).toBeCloseTo((2 / 3) * 100);
});

it('S3-08: yêu cầu quyền riêng và trả báo cáo rỗng khi không có tổng kết', async () => {
  prisma.courseSummary.findMany.mockResolvedValue([]);
  expect((await getReport()).body.data).toMatchObject({
    items: [],
    total: 0,
    completionPercent: 0,
  });
  expect((await getReport('', { from: filter.to, to: filter.from })).status).toBe(400);

  invalidateRoleCache();
  prisma.rolePermission.findMany.mockResolvedValue([{ permission: { code: P.REPORT_VIEW } }]);
  expect((await getReport()).status).toBe(403);
  expect((await getReport('/export')).status).toBe(403);
});
