import { expect, test } from '@playwright/test';
import { env } from '../../core/be/src/config/env.js';
import { login } from './helpers/api-request.mjs';

const session = {
  id: 1,
  classId: 12,
  className: 'Yoga thư giãn',
  subject: 'Yoga',
  room: 'Phòng tập số 1',
  coach: 'Nguyễn Gia Huấn Luyện',
  status: 'SCHEDULED',
  enrollmentStatus: 'BOOKED',
  startAt: '2026-12-15T18:00:00+07:00',
  endAt: '2026-12-15T19:00:00+07:00',
  attendanceStatus: 'EXCUSED',
  canCancelExcuse: true,
};

test('lịch tuần vừa màn hình, mở từng ngày và giữ thông tin của buổi học', async ({
  page,
  request,
}, info) => {
  const token = await login(request, 'member1@scms.local', env.SEED_MOCK_PASSWORD);
  await page.addInitScript(
    (accessToken) =>
      localStorage.setItem('scms.auth', JSON.stringify({ state: { accessToken }, version: 0 })),
    token,
  );
  await page.clock.setFixedTime(new Date('2026-12-14T10:00:00+07:00'));
  await page.route('**/schedule/me?*', (route) =>
    route.fulfill({
      json: {
        success: true,
        data: [session, { ...session, id: 2, status: 'CANCELLED', canCancelExcuse: false }],
      },
    }),
  );
  await page.goto('/schedule?tab=own');
  const calendar = page.getByRole('region', { name: 'Lịch các buổi học' });
  await expect(calendar.getByRole('button', { name: /^Xem lịch / })).toHaveCount(7);
  await expect(calendar.getByText('Đã xin nghỉ')).toBeVisible();
  await expect(calendar.getByText('Đã đăng ký')).toHaveCount(0);
  const grid = calendar.locator('.scms-week-grid');
  expect(
    await grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length),
  ).toBe(info.project.name === 'desktop' ? 7 : 1);
  expect(await calendar.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.getByRole('switch', { name: 'Hiện lịch đã hủy' }).click();
  await expect(calendar.getByText('Đã hủy')).toBeVisible();
  await calendar.getByRole('button', { name: /Xem lịch Thứ Ba/ }).click();
  await expect(page.getByRole('heading', { name: 'Ngày 15/12/2026' })).toBeVisible();
  await expect(calendar.getByRole('button', { name: 'Hủy xin nghỉ' })).toBeVisible();
  await calendar
    .getByRole('button', { name: /Xem buổi Yoga/ })
    .first()
    .click();
  const drawer = page.getByRole('dialog');
  await expect(drawer.getByText('Đã đăng ký')).toBeVisible();
  await expect(drawer.getByText('Đã xin nghỉ')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Sau', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Xem lớp đang mở' })).toBeVisible();
});
