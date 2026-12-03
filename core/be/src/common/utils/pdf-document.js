import PDFDocument from 'pdfkit';
import { fileURLToPath } from 'node:url';
import { SPRINT3 } from '../../constants/index.js';

const FONT = fileURLToPath(new URL('../../../assets/fonts/DejaVuSans.ttf', import.meta.url));
const PDF = Object.freeze({ BRAND_FONT_SIZE: 20 });

/**
 * Vẽ phần thông tin trung tâm bằng font hỗ trợ tiếng Việt.
 * @param {import('pdfkit').default} doc
 * @param {{ name?: string, address?: string, phone?: string }} center
 */
export const drawCenterHeader = (doc, center) => {
  doc
    .font(FONT)
    .fontSize(PDF.BRAND_FONT_SIZE)
    .text(center.name ?? '', { align: 'center' })
    .fontSize(SPRINT3.PDF_FONT_SIZE)
    .text(center.address ?? '', { align: 'center' })
    .text(center.phone ?? '', { align: 'center' })
    .moveDown();
};

/**
 * Tạo Buffer PDF hoàn chỉnh để controller gửi về client.
 * @param {(doc: import('pdfkit').default) => void} draw
 * @param {string} title
 * @returns {Promise<Buffer>}
 */
export const renderPdf = (draw, title) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A5',
      margin: SPRINT3.PDF_MARGIN,
      info: { Title: title },
    });
    const parts = [];
    doc.on('data', (part) => parts.push(part));
    doc.on('end', () => resolve(Buffer.concat(parts)));
    doc.on('error', reject);
    draw(doc);
    doc.end();
  });
