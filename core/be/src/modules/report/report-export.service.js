import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { dashboard } from './report.service.js';

const PDF_TITLE_SIZE = 16;
const PDF_BODY_SIZE = 10;
/** Giữ tên cột xuất file và lấy số liệu theo cùng quy tắc với dashboard. */
export const buildReportExport = async (query) => {
  const { rows, comparison } = await dashboard(query);
  return rows.map((row, index) => ({
    period: row.date,
    received: row.revenue,
    refunded: row.refunded,
    net: row.net,
    ...(comparison && { previousNet: comparison.rows[index]?.net ?? 0 }),
  }));
};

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
  const rows = await buildReportExport(query);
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
