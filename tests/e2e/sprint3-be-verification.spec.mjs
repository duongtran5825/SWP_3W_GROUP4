import { expect, test } from '@playwright/test';
import { env } from '../../core/be/src/config/env.js';
import { login } from './helpers/ui.mjs';

const apiBase = `http://127.0.0.1:${process.env.E2E_API_PORT || '3100'}${process.env.API_PREFIX || '/api/v1'}`;
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jw5sAAAAASUVORK5CYII=',
  'base64',
);

const loginApi = async (request, email, password = env.SEED_MOCK_PASSWORD) => {
  const res = await request.post(`${apiBase}/auth/login`, {
    data: { email, password },
  });
  expect(res.status()).toBe(200);
  const body = await res.json();
  return body.data.accessToken;
};

test.describe('Sprint 3 BE & Desktop E2E Verification', () => {
  test('S3-31 & S3-32: Hồ sơ HLV, avatar và hồ sơ tập luyện hội viên qua API thật', async ({
    request,
  }) => {
    const coachToken = await loginApi(request, 'coach.yoga@scms.local');
    const memberToken = await loginApi(request, 'member1@scms.local');

    const coachGet = await request.get(`${apiBase}/me/coach-profile`, {
      headers: { Authorization: `Bearer ${coachToken}` },
    });
    expect(coachGet.status()).toBe(200);

    const coachPut = await request.put(`${apiBase}/me/coach-profile`, {
      headers: { Authorization: `Bearer ${coachToken}` },
      data: { bio: 'HLV Yoga E2E test', experienceYears: 4, showContact: true },
    });
    expect(coachPut.status()).toBe(200);
    const coachPutBody = await coachPut.json();
    expect(coachPutBody.data.bio).toBe('HLV Yoga E2E test');

    const avatarPut = await request.put(`${apiBase}/me/coach-profile/avatar`, {
      headers: {
        Authorization: `Bearer ${coachToken}`,
        'Content-Type': 'image/png',
      },
      data: PNG,
    });
    expect(avatarPut.status()).toBe(200);

    const avatarGet = await request.get(`${apiBase}/me/coach-profile/avatar`, {
      headers: { Authorization: `Bearer ${coachToken}` },
    });
    expect(avatarGet.status()).toBe(200);
    expect(avatarGet.headers()['content-type']).toContain('image/png');

    const memberPut = await request.put(`${apiBase}/me/member-profile`, {
      headers: { Authorization: `Bearer ${memberToken}` },
      data: { goals: 'Tăng sức bền E2E', level: 'INTERMEDIATE', shareWithCoach: false },
    });
    expect(memberPut.status()).toBe(200);
    const memberPutBody = await memberPut.json();
    expect(memberPutBody.data.goals).toBe('Tăng sức bền E2E');

    const coachStudents = await request.get(`${apiBase}/coach/members`, {
      headers: { Authorization: `Bearer ${coachToken}` },
    });
    expect(coachStudents.status()).toBe(200);
  });

  test('S3-33, S3-34 & S3-35: Tổng kết khóa, đánh giá và báo cáo doanh thu/hội viên', async ({
    request,
  }) => {
    const managerToken = await loginApi(request, env.SEED_ADMIN_EMAIL, env.SEED_ADMIN_PASSWORD);
    const coachToken = await loginApi(request, 'coach.yoga@scms.local');

    const summaries = await request.get(`${apiBase}/course-summaries`, {
      headers: { Authorization: `Bearer ${coachToken}` },
    });
    expect(summaries.status()).toBe(200);

    const dashboard = await request.get(
      `${apiBase}/reports/dashboard?from=2026-12-01&to=2026-12-11&groupBy=day&compare=previous`,
      { headers: { Authorization: `Bearer ${managerToken}` } },
    );
    expect(dashboard.status()).toBe(200);
    const dashBody = await dashboard.json();
    expect(dashBody.data.comparison).toBeTruthy();
    expect(dashBody.data.breakdown).toBeTruthy();

    const membersReport = await request.get(
      `${apiBase}/reports/members?from=2026-12-01&to=2026-12-11&groupBy=day`,
      { headers: { Authorization: `Bearer ${managerToken}` } },
    );
    expect(membersReport.status()).toBe(200);
    const memBody = await membersReport.json();
    expect(Array.isArray(memBody.data.rows)).toBe(true);

    const membersCsv = await request.get(
      `${apiBase}/reports/members/export?from=2026-12-01&to=2026-12-11&groupBy=day&format=csv`,
      { headers: { Authorization: `Bearer ${managerToken}` } },
    );
    expect(membersCsv.status()).toBe(200);
    expect(membersCsv.headers()['content-type']).toContain('text/csv');
  });

  test('S3-36: Desktop UI đăng nhập lễ tân, xem lịch lớp và trang thanh toán/đối soát', async ({
    page,
    baseURL,
  }) => {
    await login(page, { email: 'letan@scms.local' }, env.SEED_MOCK_PASSWORD, `${baseURL}/schedule`);
    await expect(page.getByRole('heading', { name: 'Lớp học và lịch tập' })).toBeVisible();
    await page.goto(`${baseURL}/payments`);
    await expect(page.locator('body')).not.toContainText('Không thể kết nối máy chủ');
  });
});
