import { PERMISSIONS as P, SETTING_KEYS as K } from '@scms/shared';
import supertest from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../src/app.js';
import { signAccessToken } from '../src/common/utils/jwt.js';
import { prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { invalidateRoleCache } from '../src/modules/permission/permission.service.js';

vi.mock('../src/config/db.js', async (importOriginal) => ({
  ...(await importOriginal()),
  prisma: {
    $transaction: vi.fn(),
    user: {
      findUnique: vi.fn(),
      findUniqueOrThrow: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
    },
    rolePermission: { findMany: vi.fn() },
    systemSetting: { findUnique: vi.fn() },
    coachSubject: { findFirst: vi.fn() },
    coachProfile: { findUnique: vi.fn(), upsert: vi.fn() },
    memberProfile: { findUnique: vi.fn(), upsert: vi.fn() },
    classEnrollment: { findMany: vi.fn() },
    attendance: { findMany: vi.fn() },
    courseSummaryItem: { findMany: vi.fn() },
    auditLog: { create: vi.fn() },
  },
}));

const account = (id, roleId, email) => ({ id, roleId, email, status: 'ACTIVE', tokenVersion: 0 });
const coachUser = account(10, 2, 'coach@scms.test');
const memberUser = account(20, 3, 'mem@scms.test');
const coachToken = signAccessToken({ sub: coachUser.id });
const memberToken = signAccessToken({ sub: memberUser.id });
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jw5sAAAAASUVORK5CYII=',
  'base64',
);

const mockAuth = (user, perms) => {
  const users = [coachUser, memberUser];
  prisma.user.findUnique.mockImplementation(
    async ({ where }) => users.find((u) => u.id === where.id) ?? null,
  );
  prisma.rolePermission.findMany.mockResolvedValue(perms.map((code) => ({ permission: { code } })));
};

beforeEach(() => {
  vi.resetAllMocks();
  invalidateRoleCache();
  prisma.$transaction.mockImplementation((work) => work(prisma));
  prisma.auditLog.create.mockResolvedValue({ id: 1 });
  prisma.systemSetting.findUnique.mockImplementation(async ({ where }) => {
    if (where.key === K.COACH_BIO_MAX_LENGTH) return { value: '50' };
    if (where.key === K.COACH_MEMBER_VIEW_DAYS) return { value: '30' };
    return null;
  });
});

describe('S3-05: Danh bạ huấn luyện viên', () => {
  const directory = () => supertest(app).get(`${env.API_PREFIX}/coaches`);

  it('requires directory permission and returns a paginated list for members', async () => {
    expect((await directory()).status).toBe(401);
    mockAuth(memberUser, [P.MEMBER_PROFILE_READ_OWN]);
    expect((await directory().set('Authorization', `Bearer ${memberToken}`)).status).toBe(403);

    invalidateRoleCache();
    mockAuth(memberUser, [P.COACH_PROFILE_READ]);
    prisma.$transaction.mockImplementation((queries) => Promise.all(queries));
    prisma.user.findMany.mockResolvedValue([]);
    prisma.user.count.mockResolvedValue(0);
    const response = await directory()
      .set('Authorization', `Bearer ${memberToken}`)
      .query({ page: 2, pageSize: 5, subjectId: 3 });
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ data: [], meta: { page: 2, pageSize: 5, total: 0 } });
  });

  it('serves avatar bytes from Prisma without caching the result', async () => {
    mockAuth(memberUser, [P.COACH_PROFILE_READ]);
    prisma.user.findFirst.mockResolvedValue({
      coachProfile: { avatarData: new Uint8Array(PNG), avatarMime: 'image/png' },
    });
    const response = await supertest(app)
      .get(`${env.API_PREFIX}/coaches/${coachUser.id}/avatar`)
      .set('Authorization', `Bearer ${memberToken}`);
    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toBe('image/png');
    expect(response.headers['cache-control']).toBe('private, no-store');
    expect(response.body).toEqual(PNG);
  });
});

describe('S3-31 & S3-32: Hồ sơ HLV & Hồ sơ tập luyện hội viên', () => {
  it('HLV xem và cập nhật hồ sơ; kiểm tra quyền và giới hạn bio từ cấu hình', async () => {
    mockAuth(coachUser, [P.COACH_PROFILE_UPDATE_OWN]);
    prisma.coachProfile.findUnique.mockResolvedValue(null);

    const getRes = await supertest(app)
      .get(`${env.API_PREFIX}/me/coach-profile`)
      .set('Authorization', `Bearer ${coachToken}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.publicEmail).toBe(coachUser.email);

    const tooLong = await supertest(app)
      .put(`${env.API_PREFIX}/me/coach-profile`)
      .set('Authorization', `Bearer ${coachToken}`)
      .send({ bio: 'a'.repeat(51) });
    expect(tooLong.status).toBe(400);

    prisma.coachProfile.upsert.mockResolvedValue({ userId: coachUser.id, bio: 'HLV Yoga' });
    const putRes = await supertest(app)
      .put(`${env.API_PREFIX}/me/coach-profile`)
      .set('Authorization', `Bearer ${coachToken}`)
      .send({ bio: 'HLV Yoga', experienceYears: 5, showContact: true });
    expect(putRes.status).toBe(200);
    expect(prisma.auditLog.create).toHaveBeenCalledTimes(1);
  });

  it('từ chối upload avatar sai chữ ký SVG và chấp nhận PNG hợp lệ', async () => {
    mockAuth(coachUser, [P.COACH_PROFILE_UPDATE_OWN]);
    const badRes = await supertest(app)
      .put(`${env.API_PREFIX}/me/coach-profile/avatar`)
      .set('Authorization', `Bearer ${coachToken}`)
      .set('Content-Type', 'image/png')
      .send(Buffer.from('<svg/>'));
    expect(badRes.status).toBe(400);

    prisma.user.findUniqueOrThrow.mockResolvedValue(coachUser);
    prisma.coachProfile.findUnique.mockResolvedValue({
      userId: coachUser.id,
      avatarMime: 'image/png',
      avatarData: PNG,
    });
    prisma.coachProfile.upsert.mockResolvedValue({ userId: coachUser.id });

    const okRes = await supertest(app)
      .put(`${env.API_PREFIX}/me/coach-profile/avatar`)
      .set('Authorization', `Bearer ${coachToken}`)
      .set('Content-Type', 'image/png')
      .send(PNG);
    expect(okRes.status).toBe(200);
    expect(okRes.body.data.hasAvatar).toBe(true);

    const imgRes = await supertest(app)
      .get(`${env.API_PREFIX}/me/coach-profile/avatar`)
      .set('Authorization', `Bearer ${coachToken}`);
    expect(imgRes.status).toBe(200);
    expect(imgRes.headers['content-type']).toContain('image/png');
  });

  it('hội viên tự cập nhật hồ sơ tập luyện và HLV chỉ xem được khi có chia sẻ trong phạm vi lớp', async () => {
    mockAuth(memberUser, [P.MEMBER_PROFILE_READ_OWN, P.MEMBER_PROFILE_UPDATE_OWN]);
    prisma.memberProfile.upsert.mockResolvedValue({
      userId: memberUser.id,
      goals: 'Tăng sức bền',
      healthNotes: 'Đau gối',
      shareWithCoach: false,
      level: 'BEGINNER',
      birthDate: null,
    });

    const saveRes = await supertest(app)
      .put(`${env.API_PREFIX}/me/member-profile`)
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ goals: 'Tăng sức bền', healthNotes: 'Đau gối', shareWithCoach: false });
    expect(saveRes.status).toBe(200);
    expect(saveRes.body.data.goals).toBe('Tăng sức bền');

    invalidateRoleCache();
    mockAuth(coachUser, [P.MEMBER_PROFILE_VIEW_ASSIGNED]);
    prisma.classEnrollment.findMany.mockResolvedValue([]);
    const forbiddenRes = await supertest(app)
      .get(`${env.API_PREFIX}/coach/members/${memberUser.id}`)
      .set('Authorization', `Bearer ${coachToken}`);
    expect(forbiddenRes.status).toBe(403);

    const future = new Date(Date.now() + 86400000);
    prisma.classEnrollment.findMany.mockResolvedValue([
      {
        classId: 1,
        memberId: memberUser.id,
        status: 'BOOKED',
        enrolledAt: new Date(Date.now() - 86400000),
        cancelledAt: null,
        member: { id: memberUser.id, fullName: 'Hội viên A', email: memberUser.email, phone: null },
        gymClass: {
          id: 1,
          name: 'Yoga Sáng',
          coachId: coachUser.id,
          status: 'OPEN',
          sessions: [
            { id: 101, coachId: coachUser.id, status: 'SCHEDULED', startAt: future, endAt: future },
          ],
        },
      },
    ]);
    prisma.memberProfile.findUnique.mockResolvedValue({
      userId: memberUser.id,
      goals: 'Tăng sức bền',
      healthNotes: 'Đau gối',
      shareWithCoach: false,
    });
    prisma.attendance.findMany.mockResolvedValue([]);
    prisma.courseSummaryItem.findMany.mockResolvedValue([]);

    const hiddenRes = await supertest(app)
      .get(`${env.API_PREFIX}/coach/members/${memberUser.id}`)
      .set('Authorization', `Bearer ${coachToken}`);
    expect(hiddenRes.status).toBe(200);
    expect(hiddenRes.body.data.sharingEnabled).toBe(false);
    expect(hiddenRes.body.data.trainingProfile).toBeUndefined();
  });
});
