import { randomUUID } from 'node:crypto';
import { PERMISSIONS } from '@scms/shared';
import { test, expect } from '@playwright/test';
import { prisma, Enums } from '../../core/be/src/config/db.js';
import { hashPassword } from '../../core/be/src/common/utils/password.js';
import { loginKey } from '../../core/be/src/modules/auth/login-lock.service.js';
import { login } from './helpers/ui.mjs';

const password = randomUUID();
let member;
test.beforeAll(async () => {
  const role = await prisma.role.findFirstOrThrow({
    where: { permissions: { some: { permission: { code: PERMISSIONS.SCHEDULE_VIEW_OWN } } } },
    orderBy: { isDefault: 'desc' },
    select: { id: true },
  });
  member = await prisma.user.create({
    data: {
      roleId: role.id,
      email: `inbox-${randomUUID()}@scms.test`,
      emailVerifiedAt: new Date(),
      passwordHash: await hashPassword(password),
      fullName: 'Kiểm thử thông báo',
    },
  });
  await prisma.notification.createMany({
    data: ['Một', 'Hai', 'Ba'].map((title) => ({
      userId: member.id,
      kind: Enums.NotificationKind.CLASS_CHANGED,
      title: `Thông báo kiểm thử ${title}`,
      message: 'Nội dung lịch học đã thay đổi.',
    })),
  });
});

test.afterAll(async () => {
  if (member) {
    await prisma.$transaction([
      prisma.notification.deleteMany({ where: { userId: member.id } }),
      prisma.loginThrottle.deleteMany({ where: { key: loginKey(member) } }),
      prisma.auditLog.deleteMany({ where: { userId: member.id } }),
      prisma.user.delete({ where: { id: member.id } }),
    ]);
  }
  await prisma.$disconnect();
});

test('Thông báo: đọc từ chuông, chọn nhiều và cập nhật trạng thái trên trang', async ({ page }) => {
  const errors = [];
  const warnings = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (/deprecated|disabled.*empty.*value/.test(message.text())) warnings.push(message.text());
  });
  await login(page, member, password);
  await page.getByRole('button', { name: 'Thông báo', exact: true }).click();
  const panel = page.locator('.scms-notification-panel');
  const first = panel
    .locator('.scms-notification-item')
    .filter({ hasText: 'Thông báo kiểm thử Một' });
  await first.getByRole('button', { name: 'Đánh dấu đã đọc', exact: true }).click();
  await expect(first.getByText('Đã đọc', { exact: true })).toBeVisible();
  await panel.getByRole('link', { name: 'Xem tất cả thông báo' }).click();
  await expect(page.getByRole('heading', { name: 'Thông báo', exact: true })).toBeVisible();
  const inbox = page.locator('.scms-notification-page');
  await expect(inbox.getByText('Chưa đọc: 2', { exact: true })).toBeVisible();
  await inbox.getByText('Chưa đọc', { exact: true }).click();
  await expect(inbox.locator('.scms-notification-item')).toHaveCount(2);
  await expect(inbox.getByRole('button', { name: /Đánh dấu đã đọc \(/ })).toHaveCount(0);
  for (const title of ['Hai', 'Ba'])
    await page
      .getByRole('checkbox', { name: `Chọn thông báo: Thông báo kiểm thử ${title}`, exact: true })
      .check();
  await page.getByRole('button', { name: 'Đánh dấu đã đọc (2)', exact: true }).click();
  await expect(page.getByText('Chưa đọc: 0', { exact: true })).toBeVisible();
  await expect(inbox.getByText('Không có thông báo')).toBeVisible();
  await inbox.getByText('Đã đọc', { exact: true }).click();
  await expect(inbox.locator('.scms-notification-item')).toHaveCount(3);
  await expect(inbox.getByRole('checkbox')).toHaveCount(0);
  expect(await prisma.notification.count({ where: { userId: member.id, readAt: null } })).toBe(0);
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    .toBe(true);
  expect(errors).toEqual([]);
  expect(warnings).toEqual([]);
});
