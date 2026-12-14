import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { ApiError } from '../../common/errors/api-error.js';
import { prisma } from '../../config/db.js';

const MAX_WIDTH = 1280;
const MAX_HEIGHT = 960;

/** Chuẩn hóa ảnh trước khi mở giao dịch lưu lớp. */
export async function prepareImage(value) {
  if (!value) return value;
  const input = Buffer.from(value.slice(value.indexOf(',') + 1), 'base64');
  try {
    const image = sharp(input, { limitInputPixels: 16000000 });
    const { format } = await image.metadata();
    if (!['jpeg', 'png', 'webp'].includes(format)) throw new Error('Invalid format');
    const bytes = await image
      .rotate()
      .resize(MAX_WIDTH, MAX_HEIGHT, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer();
    return { path: `/classes/images/${randomUUID()}.webp`, bytes };
  } catch {
    throw ApiError.badRequest('Không đọc được ảnh lớp. Hãy chọn ảnh JPG, PNG hoặc WebP khác.');
  }
}

/** Chỉ công khai ảnh bìa đã chuyển sang WebP qua đường dẫn ngẫu nhiên. */
export async function serveClassImage(req, res) {
  const path = `/classes/images/${req.params.filename}`;
  const image = await prisma.classImage.findUnique({ where: { path }, select: { bytes: true } });
  if (!image) throw ApiError.notFound('Không tìm thấy ảnh lớp');
  res
    .set('Cross-Origin-Resource-Policy', 'cross-origin')
    .type('image/webp')
    .send(Buffer.from(image.bytes));
}
