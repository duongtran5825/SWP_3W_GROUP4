import sharp from 'sharp';
import { ApiError } from '../../common/errors/api-error.js';
import { prisma } from '../../config/db.js';
import { PROFILE_LIMITS as L } from '../../constants/profile.js';
import { saveProfile } from './profile.service.js';

const MAX_EDGE = { avatar: 512, cover: 1600 };

async function preparePhoto(body, mime, kind) {
  if (!Buffer.isBuffer(body) || !body.length || body.length > L.AVATAR_BYTES)
    throw ApiError.badRequest('Chọn ảnh JPG, PNG hoặc WebP tối đa 2 MB');
  try {
    const image = sharp(body, { limitInputPixels: 25000000 });
    const { format } = await image.metadata();
    if (!['jpeg', 'png', 'webp'].includes(format) || mime !== 'image/' + format)
      throw new Error('Invalid format');
    return await image
      .rotate()
      .resize(MAX_EDGE[kind], MAX_EDGE[kind], {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 86 })
      .toBuffer();
  } catch {
    throw ApiError.badRequest('Không đọc được ảnh. Hãy chọn ảnh JPG, PNG hoặc WebP khác.');
  }
}

/** Chuẩn hóa và lưu ảnh cho chính HLV đang đăng nhập. */
export const updatePhoto = async (kind, body, mime, actor) => {
  const bytes = await preparePhoto(body, mime, kind);
  const account = await prisma.user.findUniqueOrThrow({
    where: { id: actor.id },
    select: { email: true },
  });
  const existing = await prisma.coachProfile.findUnique({
    where: { userId: actor.id },
    select: { userId: true },
  });
  await saveProfile(
    'coachProfile',
    actor.id,
    {
      ...(!existing && { publicEmail: account.email }),
      [kind + 'Data']: bytes,
      [kind + 'Mime']: 'image/webp',
    },
    actor,
  );

  return kind === 'cover' ? { hasCover: true } : { hasAvatar: true };
};

/** Chỉ đọc loại ảnh mà HLV yêu cầu. */
export const getOwnPhoto = async (id, kind) => {
  const item = await prisma.coachProfile.findUnique({
    where: { userId: id },
    select: { [kind + 'Mime']: true, [kind + 'Data']: true },
  });
  if (!item?.[kind + 'Data']) throw ApiError.notFound('Chưa có ảnh');
  return { mime: item[kind + 'Mime'], bytes: Buffer.from(item[kind + 'Data']) };
};
