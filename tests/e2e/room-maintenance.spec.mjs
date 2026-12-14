import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { prisma } from '../../core/be/src/config/db.js';
import { env } from '../../core/be/src/config/env.js';
import { authenticated, login } from './helpers/api-request.mjs';

const date = new Date('2099-01-10');
const at = (time) => new Date(`2099-01-10T${time}:00+07:00`);
const reason = 'Bảo trì máy lạnh';

async function createFixture() {
  const name = `E2E bảo trì ${randomUUID().slice(0, 8)}`;
  return prisma.gymClass.create({
    data: {
      name: `Lớp ${name}`,
      room: { create: { name, capacity: 10 } },
      subject: { create: { name } },
      coach: { connect: { email: env.SEED_ADMIN_EMAIL } },
      capacity: 10,
      startsOn: date,
      endsOn: date,
      weeklySchedule: [{ dayOfWeek: date.getUTCDay(), startTime: '18:00', endTime: '19:00' }],
      registrationStartAt: new Date(),
      registrationEndAt: at('18:00'),
      sessions: { create: { startAt: at('18:00'), endAt: at('19:00') } },
    },
    include: { room: true, sessions: true },
  });
}

async function cleanup({ id, roomId, subjectId }) {
  const plans = await prisma.roomMaintenance.findMany({ where: { roomId } });
  await prisma.$transaction([
    prisma.auditLog.deleteMany({
      where: { entity: 'RoomMaintenance', entityId: { in: plans.map((plan) => String(plan.id)) } },
    }),
    prisma.roomMaintenance.deleteMany({ where: { roomId } }),
    prisma.gymClass.delete({ where: { id } }),
    prisma.room.delete({ where: { id: roomId } }),
    prisma.subject.delete({ where: { id: subjectId } }),
  ]);
}

async function enterRange(dialog, start, end) {
  const inputs = dialog.locator('.ant-picker input');
  for (const [index, time] of [start, end].entries()) {
    await inputs.nth(index).fill(`10/01/2099 ${time}`);
    await inputs.nth(index).press('Enter');
  }
  await dialog.getByLabel('Lý do', { exact: true }).fill(reason);
}

test('S3-85: chặn bảo trì trùng buổi học và cho phép bảo trì sát giờ học', async ({
  page,
  request,
}) => {
  const token = await login(request, env.SEED_ADMIN_EMAIL, env.SEED_ADMIN_PASSWORD);
  const api = authenticated(request, token);
  const item = await createFixture();
  const path = `/rooms/${item.roomId}/maintenance`;
  try {
    for (const [start, end] of [
      ['18:00', '19:00'],
      ['17:30', '18:01'],
      ['18:15', '18:30'],
    ]) {
      await api('POST', path, { startAt: at(start), endAt: at(end), reason }, 409);
    }
    await api('POST', path, { startAt: at('17:00'), endAt: at('18:00'), reason }, 201);

    await page.addInitScript(
      (accessToken) =>
        localStorage.setItem('scms.auth', JSON.stringify({ state: { accessToken }, version: 0 })),
      token,
    );
    await page.goto('/schedule?tab=rooms');
    const search = page.getByPlaceholder('Tìm tên danh mục');
    await search.fill(item.room.name);
    await search.press('Enter');
    await page.getByRole('button', { name: `Bảo trì ${item.room.name}`, exact: true }).click();
    const dialog = page.getByRole('dialog');
    const preview = dialog.getByRole('button', { name: 'Xem buổi bị ảnh hưởng' });
    const apply = dialog.getByRole('button', { name: 'Áp dụng kế hoạch' });
    await enterRange(dialog, '18:45', '19:15');
    await preview.click();
    await expect(dialog.getByText('Bảo trì trùng lịch học.', { exact: false })).toBeVisible();
    await expect(dialog.getByText(item.name)).toBeVisible();
    await expect(apply).toBeDisabled();
    await expect(dialog.getByRole('combobox')).toHaveCount(0);

    await enterRange(dialog, '19:00', '20:00');
    await expect(dialog.getByText(item.name)).toHaveCount(0);
    await expect(apply).toBeDisabled();
    await preview.click();
    await expect(apply).toBeEnabled();

    // Một buổi mới được xếp vào phòng trong lúc quản lý đang xem kết quả.
    const added = await prisma.classSession.create({
      data: { classId: item.id, roomId: item.roomId, startAt: at('19:30'), endAt: at('20:30') },
    });
    await apply.click();
    await expect(dialog.getByText('Bảo trì trùng lịch học.', { exact: false })).toBeVisible();
    await expect(apply).toBeDisabled();
    await expect(dialog.getByText('Khung giờ bảo trì không trùng lịch học.')).toHaveCount(0);

    const cancelled = await prisma.classSession.update({
      where: { id: added.id },
      data: { status: 'CANCELLED' },
    });
    await preview.click();
    await expect(apply).toBeEnabled();
    await apply.click();
    await expect(dialog).not.toBeVisible();
    const plans = await prisma.roomMaintenance.findMany({
      where: { roomId: item.roomId },
      orderBy: { startAt: 'asc' },
    });
    expect(plans).toHaveLength(2);
    expect(plans[1]).toMatchObject({ startAt: at('19:00'), endAt: at('20:00'), reason });
    const sessions = await prisma.classSession.findMany({
      where: { classId: item.id },
      orderBy: { startAt: 'asc' },
    });
    expect(sessions).toEqual([...item.sessions, cancelled]);
  } finally {
    await cleanup(item);
  }
});
