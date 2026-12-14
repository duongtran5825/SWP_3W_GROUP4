import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { PERMISSIONS } from '@scms/shared';
import { env } from '../../core/be/src/config/env.js';
import { CENTER_MANAGER_ROLE_CODE } from '../../core/be/src/constants/index.js';
import { apiRoot, authenticated, login } from './helpers/api-request.mjs';

test('vai trò lưu quyền đã chọn và quản lý trung tâm giữ tất cả quyền', async ({
  page,
  request,
}) => {
  const token = await login(request, env.SEED_ADMIN_EMAIL, env.SEED_ADMIN_PASSWORD);
  const api = authenticated(request, token);
  const [roles, groups] = await Promise.all([api('GET', '/roles'), api('GET', '/permissions')]);
  const manager = roles.find(({ code }) => code === CENTER_MANAGER_ROLE_CODE);
  const permissions = groups.flatMap((group) => group.permissions);
  const ownSchedule = permissions.find(({ code }) => code === PERMISSIONS.SCHEDULE_VIEW_OWN);
  expect(manager.permissionCodes.toSorted()).toEqual(
    permissions.map(({ code }) => code).toSorted(),
  );

  await page.addInitScript(
    (accessToken) =>
      localStorage.setItem('scms.auth', JSON.stringify({ state: { accessToken }, version: 0 })),
    token,
  );
  await page.goto('/system/roles');
  const modal = page.getByRole('dialog');
  const scheduleHeader = modal.getByRole('button', { name: 'Lịch tập', exact: true });
  const scheduleGroup = modal.getByRole('checkbox', { name: 'Chọn tất cả quyền nhóm Lịch tập' });
  const ownScheduleCheckbox = modal.getByRole('checkbox', { name: ownSchedule.label, exact: true });

  await page
    .getByRole('row')
    .filter({ hasText: CENTER_MANAGER_ROLE_CODE })
    .getByRole('button', { name: 'Sửa' })
    .click();
  await expect(scheduleGroup).toBeChecked();
  await expect(scheduleGroup).toBeDisabled();
  await scheduleHeader.click();
  await expect(ownScheduleCheckbox).toBeHidden();
  await scheduleHeader.press('Enter');
  await expect(ownScheduleCheckbox).toBeVisible();
  await expect(ownScheduleCheckbox).toBeChecked();
  await modal.getByRole('button', { name: 'Hủy' }).click();

  const code = `ROLE_UI_${randomUUID().slice(0, 8).toUpperCase()}`;
  let createdId;
  try {
    await page.getByRole('button', { name: 'Thêm vai trò' }).click();
    await modal.getByLabel('Mã vai trò').fill(code);
    await modal.getByLabel('Tên hiển thị').fill('Vai trò kiểm thử phân quyền');
    await scheduleHeader.click();
    await expect(scheduleHeader).toHaveAttribute('aria-expanded', 'false');
    await scheduleGroup.check();
    await expect(scheduleHeader).toHaveAttribute('aria-expanded', 'false');
    await scheduleHeader.click();
    await expect(ownScheduleCheckbox).toBeChecked();
    await ownScheduleCheckbox.uncheck();

    const saved = page.waitForResponse(
      (response) => response.url() === `${apiRoot}/roles` && response.request().method() === 'POST',
    );
    await modal.getByRole('button', { name: 'Lưu' }).click();
    const response = await saved;
    expect(response.status()).toBe(201);
    const created = (await response.json()).data;
    createdId = created.id;
    expect(created.permissionCodes.length).toBeGreaterThan(0);
    expect(created.permissionCodes).not.toContain(ownSchedule.code);

    await page
      .getByRole('row')
      .filter({ hasText: code })
      .getByRole('button', { name: 'Sửa' })
      .click();
    await expect(scheduleGroup).toHaveJSProperty('indeterminate', true);
    await expect(ownScheduleCheckbox).not.toBeChecked();
    await ownScheduleCheckbox.check();
    await modal.getByRole('button', { name: 'Lưu' }).click();
    await expect(modal).toBeHidden();
    const updated = await api('GET', `/roles/${createdId}`);
    expect(updated.permissionCodes).toContain(ownSchedule.code);
  } finally {
    if (createdId) {
      const deleted = await request.delete(`${apiRoot}/roles/${createdId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      expect(deleted.status()).toBe(204);
    }
  }
});
