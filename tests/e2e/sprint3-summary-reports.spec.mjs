import { expect, test as base } from '@playwright/test';
import { createRequire } from 'node:module';
import { vietnamDate } from '../../core/be/src/common/utils/vietnam-date.js';
import { env } from '../../core/be/src/config/env.js';
import { authenticated, apiRoot, login } from './helpers/api-request.mjs';
import { cleanupPaymentFixture, createPaymentFixture } from './helpers/payment-reconciliation.mjs';
import { cleanupSummary, seedDraft, seedRevenue } from './helpers/summary-reports.mjs';

// Load ExcelJS and its CommonJS ZIP dependencies through Node in Playwright.
const { Workbook } = createRequire(import.meta.url)('exceljs');

const test = base.extend({
  course: async ({ request }, use) => {
    const fixture = await createPaymentFixture('e2e-s312');
    try {
      const member = await login(request, fixture.member.email, fixture.password);
      const coach = await login(request, fixture.coach.email, fixture.password);
      const manager = await login(request, env.SEED_ADMIN_EMAIL, env.SEED_ADMIN_PASSWORD);
      await use({
        fixture,
        asMember: authenticated(request, member),
        asCoach: authenticated(request, coach),
        asManager: authenticated(request, manager),
        download: async (path, type, extension, token = manager) => {
          const response = await request.get(apiRoot + path, {
            headers: { Authorization: `Bearer ${token}` },
          });
          expect(response.status(), path).toBe(200);
          expect(response.headers()['content-type']).toContain(type);
          expect(response.headers()['content-disposition']).toContain(`.${extension}`);
          return response.body();
        },
        memberToken: member,
      });
    } finally {
      await cleanupSummary(fixture);
      await cleanupPaymentFixture(fixture);
    }
  },
});

test('S3-12 tổng kết: công bố snapshot, tải PDF, mở lại và cập nhật báo cáo Excel', async ({
  course,
}) => {
  const { fixture, asCoach, asManager, asMember, download, memberToken } = course;
  const endAt = await seedDraft(fixture);
  const classId = fixture.course.id;
  const path = `/classes/${classId}/summary`;
  const draft = await asCoach('GET', path);
  const [item] = draft.items;
  expect(item.attendance).toMatchObject({ percent: 50, missing: 1 });
  expect(await asMember('GET', '/me/course-results')).toEqual([]);
  await asCoach('POST', `${path}/publish`, {}, 422);
  await asCoach('PUT', `${path}/items/${item.id}`, { result: item.suggestedResult, progress: 4 });
  await asCoach('POST', `${path}/publish`, {}, 409);
  const acceptance = { acknowledgeMissingAttendance: true };
  expect(await asCoach('POST', `${path}/publish`, acceptance)).toMatchObject({
    status: 'PUBLISHED',
    revision: 1,
  });

  const [result] = await asMember('GET', '/me/course-results');
  expect(result).toMatchObject({ id: item.id, attendanceSnapshot: { percent: 50, missing: 1 } });
  const pdfPath = `/me/course-results/${item.id}/pdf`;
  const pdf = await download(pdfPath, 'application/pdf', 'pdf', memberToken);
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');

  const day = vietnamDate(endAt);
  const params = `?from=${day}&to=${day}&coachId=${fixture.coach.id}&subjectId=${fixture.subject.id}`;
  const report = (suffix = '') => `/reports/course-summaries${suffix}${params}`;
  const published = await asManager('GET', report());
  expect(published).toMatchObject({
    total: 1,
    published: 1,
    items: [{ classId, attendancePercent: 50, submitted: true }],
  });
  const book = new Workbook();
  await book.xlsx.load(await download(report('/export'), 'spreadsheetml.sheet', 'xlsx'));
  const sheet = book.getWorksheet('Tổng kết khoá');
  expect(sheet.getCell('A2').value).toBe(fixture.course.name);
  expect(sheet.getCell('H2').value).toBe(published.items[0].attendancePercent);
  expect(book.getWorksheet('Tình trạng công bố').getCell('B4').value).toBe(published.published);

  await asManager('POST', `${path}/reopen`, { reason: 'Cập nhật nhận xét' });
  expect(await asMember('GET', '/me/course-results')).toEqual([]);
  await asMember('GET', pdfPath, undefined, 404);
  expect(await asManager('GET', report())).toMatchObject({ published: 0 });
  expect(await asCoach('POST', `${path}/publish`, acceptance)).toMatchObject({
    status: 'PUBLISHED',
    revision: 2,
  });
});

test('S3-12 đánh giá: tạo một lần, cập nhật và ẩn nhận xét vẫn giữ điểm sao', async ({
  course,
}) => {
  const { fixture, asMember, asCoach, asManager } = course;
  await seedDraft(fixture);
  const path = `/classes/${fixture.course.id}/ratings`;
  expect(await asMember('GET', `${path}/me`)).toMatchObject({ rating: null, canRate: true });
  const data = { courseStars: 5, coachStars: 4, comment: 'Nội dung đánh giá E2E' };
  const rating = await asMember('POST', path, data, 201);
  await asMember('POST', path, data, 409);
  const edited = { ...data, coachStars: 3, comment: 'Đã sửa nội dung E2E' };
  expect(await asMember('PUT', path, edited)).toMatchObject({ id: rating.id, ...edited });
  const list = `/coaches/${fixture.coach.id}/ratings`;
  const [visible] = await asCoach('GET', list);
  expect(visible).not.toHaveProperty('memberId');
  expect(visible.memberName).not.toBe(fixture.member.fullName);
  expect(visible.comment).toBe(edited.comment);

  await asManager('PATCH', `/course-ratings/${rating.id}/moderation`, {
    hidden: true,
    reason: 'Kiểm duyệt nhận xét demo',
  });
  expect(await asCoach('GET', list)).toMatchObject([
    { id: rating.id, comment: null, hidden: true, courseStars: 5, coachStars: 3 },
  ]);
  expect(await asManager('GET', list)).toMatchObject([
    { id: rating.id, memberId: fixture.member.id, comment: edited.comment, hidden: true },
  ]);
});

test('S3-12 doanh thu: biên ngày Việt Nam, so sánh kỳ trước và CSV/XLSX cùng số liệu', async ({
  course,
}) => {
  const { fixture, asManager, download } = course;
  await seedRevenue(fixture);
  const params = new URLSearchParams({
    from: '2026-06-01',
    to: '2026-06-02',
    groupBy: 'day',
    compare: 'previous',
    classId: String(fixture.course.id),
    memberId: String(fixture.member.id),
  });
  const revenue = await asManager('GET', `/reports/revenue?${params}`);
  expect(revenue).toMatchObject({
    revenue: 240_000,
    refunded: 40_000,
    net: 200_000,
    comparison: {
      previous: { revenue: 100_000, refunded: 0, net: 100_000 },
      percent: { net: 100 },
    },
    rows: [
      { date: '2026-06-01', revenue: 240_000, refunded: 0, net: 240_000 },
      { date: '2026-06-02', revenue: 0, refunded: 40_000, net: -40_000 },
    ],
  });
  const weekly = new URLSearchParams(params);
  weekly.set('groupBy', 'week');
  expect((await asManager('GET', `/reports/revenue?${weekly}`)).rows).toMatchObject([
    { date: '2026-06-01', revenue: 240_000, refunded: 40_000, net: 200_000 },
  ]);

  const exportPath = (format) => `/reports/export?${params}&format=${format}`;
  const expectedRows = revenue.rows.map((row, index) => [
    row.date,
    row.revenue,
    row.refunded,
    row.net,
    revenue.comparison.rows[index].net,
  ]);
  const csv = await download(exportPath('csv'), 'text/csv', 'csv');
  expect(csv.toString().trim().split(/\r?\n/u).slice(1)).toEqual(
    expectedRows.map((row) => row.map((value) => `"${value}"`).join(',')),
  );
  const book = new Workbook();
  await book.xlsx.load(await download(exportPath('xlsx'), 'spreadsheetml.sheet', 'xlsx'));
  const sheet = book.getWorksheet('Doanh thu');
  expect(sheet.rowCount).toBe(3);
  expect(expectedRows.map((_, i) => sheet.getRow(i + 2).values.slice(1))).toEqual(expectedRows);
  const pdf = await download(exportPath('pdf'), 'application/pdf', 'pdf');
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
});
