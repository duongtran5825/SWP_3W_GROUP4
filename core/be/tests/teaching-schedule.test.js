import { PERMISSIONS } from '@scms/shared';
import supertest from 'supertest';
import { expect, it, vi } from 'vitest';
import { app } from '../src/app.js';
import { signAccessToken } from '../src/common/utils/jwt.js';
import { Enums, prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';

vi.mock('../src/config/db.js', async (importOriginal) => ({
  ...(await importOriginal()),
  prisma: {
    gymClass: { findMany: vi.fn() },
    rolePermission: { findMany: vi.fn() },
    user: { findUnique: vi.fn() },
  },
}));
vi.mock('../src/modules/class/class-booking-policy.service.js', async (importOriginal) => ({
  ...(await importOriginal()),
  enrichClassView: vi.fn(async (item) => item),
}));

it('shows legacy sessions assigned to the class coach and filters out a substitute coach’s session', async () => {
  const coach = { id: 7, roleId: 2, status: Enums.UserStatus.ACTIVE, tokenVersion: 0 };
  const classId = 1;
  const date = new Date('2030-01-08T02:00:00Z');
  const mainSession = { id: 2, classId, coachId: null, startAt: date };
  const substituteSession = { id: 3, classId, coachId: 8, startAt: date };
  prisma.user.findUnique.mockResolvedValue(coach);
  prisma.rolePermission.findMany.mockResolvedValue([
    { permission: { code: PERMISSIONS.SCHEDULE_VIEW_TEACHING } },
  ]);
  prisma.gymClass.findMany.mockResolvedValue([
    {
      id: classId,
      name: 'Lớp thử nghiệm',
      startsOn: date,
      endsOn: date,
      capacity: 10,
      coachId: coach.id,
      sessions: [mainSession, substituteSession],
      subject: { name: 'Yoga' },
      room: { name: 'Phòng A' },
      coach: { fullName: 'Huấn luyện viên' },
      _count: { enrollments: 0 },
    },
  ]);

  const response = await supertest(app)
    .get(`${env.API_PREFIX}/schedule/teaching`)
    .query({ weekStart: '2030-01-07' })
    .set('Authorization', `Bearer ${signAccessToken({ sub: coach.id })}`);

  expect(response.status).toBe(200);
  expect(response.body.data).toEqual([expect.objectContaining({ id: mainSession.id, classId })]);
  const [scope] = prisma.gymClass.findMany.mock.lastCall[0].where.AND;
  expect(scope.OR).toContainEqual({
    coachId: coach.id,
    sessions: { some: { coachId: null, startAt: { gte: expect.any(Date), lt: expect.any(Date) } } },
  });
});
