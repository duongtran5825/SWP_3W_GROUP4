import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { SETTING_KEYS } from '@scms/shared';
import { prisma, Enums } from '../../config/db.js';
import { ApiError } from '../../common/errors/api-error.js';
import { TIME } from '../../constants/index.js';
import { settingService } from '../setting/setting.service.js';
import { groupReportRows, reportRange } from './report-periods.js';

const sumDays = (start, end) => Math.ceil((end - start) / TIME.MS_PER_DAY);
const PDF_TITLE_SIZE = 16;
const PDF_BODY_SIZE = 10;
const assertRange = async (query) => {
  const range = reportRange(query.from, query.to);
  if (range.start >= range.end) throw ApiError.badRequest('Khoảng báo cáo không hợp lệ');
  const limits = await settingService.getValue(SETTING_KEYS.REPORT_MAX_DAYS_BY_GROUP);
  if (sumDays(range.start, range.end) > limits[query.groupBy])
    throw ApiError.badRequest('Khoảng báo cáo vượt giới hạn cấu hình');
  return range;
};

const loadRows = async ({ start, end }, groupBy) => {
  const payments = await prisma.payment.findMany({
    where: {
      paidAt: { gte: start, lt: end },
      invoice: { status: { in: [Enums.InvoiceStatus.PAID, Enums.InvoiceStatus.REFUNDED] } },
    },
    select: { invoiceId: true, provider: true, receivedAmount: true, paidAt: true },
    orderBy: { paidAt: 'asc' },
  });
  const invoiceIds = [
    ...new Set(
      payments
        .filter((item) => item.provider !== Enums.PaymentProvider.CREDIT)
        .map((item) => item.invoiceId),
    ),
  ];
  const refunds = invoiceIds.length
    ? await prisma.refund.findMany({
        where: {
          invoiceId: { in: invoiceIds },
          caseId: null,
          status: Enums.RefundStatus.DONE,
          invoice: { paidAt: { gte: start, lt: end } },
        },
        select: { invoiceId: true, amount: true, invoice: { select: { paidAt: true } } },
        orderBy: [{ completedAt: 'asc' }, { id: 'asc' }],
      })
    : [];
  return groupReportRows(payments, refunds, groupBy);
};

/** Dữ liệu doanh thu theo kỳ; API xem trước và mọi định dạng xuất dùng chung phép tính. */
export const buildRevenueReport = async (query) => {
  const range = await assertRange(query);
  const current = await loadRows(range, query.groupBy);
  if (!query.compare) return current;
  const previousEnd = range.start;
  const previousStart = new Date(
    previousEnd.getTime() - sumDays(range.start, range.end) * TIME.MS_PER_DAY,
  );
  const previous = await loadRows({ start: previousStart, end: previousEnd }, query.groupBy);
  return current.map((row, index) => ({ ...row, previousNet: previous[index]?.net ?? 0 }));
};

/** @deprecated Dùng buildRevenueReport để tên builder phản ánh cả API và tệp xuất. */
export const buildReportExport = buildRevenueReport;

const columns = [
  { header: 'Kỳ', key: 'period' },
  { header: 'Tiền thu', key: 'received' },
  { header: 'Tiền hoàn', key: 'refunded' },
  { header: 'Doanh thu thuần', key: 'net' },
  { header: 'Kỳ trước', key: 'previousNet' },
];
const csvCell = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;

/** Tạo nội dung file theo định dạng đã xác thực. */
export const createReportFile = async (query) => {
  const rows = await buildRevenueReport(query);
  if (query.format === 'csv') {
    return {
      mime: 'text/csv; charset=utf-8',
      extension: 'csv',
      body: `\uFEFF${[
        columns.map((column) => csvCell(column.header)).join(','),
        ...rows.map((row) => columns.map(({ key }) => csvCell(row[key])).join(',')),
      ].join('\r\n')}`,
    };
  }
  if (query.format === 'xlsx') {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Doanh thu');
    sheet.columns = columns;
    sheet.addRows(rows);
    return {
      mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      extension: 'xlsx',
      body: await workbook.xlsx.writeBuffer(),
    };
  }
  const doc = new PDFDocument({ margin: 40 });
  const chunks = [];
  doc.on('data', (chunk) => chunks.push(chunk));
  const finished = new Promise((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });
  const pdfColumns = ['Period', 'Received', 'Refunds', 'Net revenue', 'Previous period'];
  doc.fontSize(PDF_TITLE_SIZE).text('Revenue report', { align: 'center' }).moveDown();
  doc.fontSize(PDF_BODY_SIZE).text(pdfColumns.join(' | '));
  for (const row of rows) doc.text(columns.map(({ key }) => row[key] ?? '').join(' | '));
  doc.end();
  return { mime: 'application/pdf', extension: 'pdf', body: await finished };
};
