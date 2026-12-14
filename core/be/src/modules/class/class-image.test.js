import sharp from 'sharp';
import { expect, it, vi } from 'vitest';
import { prepareImage } from './class-image.js';

vi.mock('../../config/db.js', () => ({ prisma: {} }));

it('rejects invalid image data even with a valid prefix', async () => {
  await expect(prepareImage('data:image/jpeg;base64,YWJj')).rejects.toMatchObject({
    statusCode: 400,
  });
});

it('creates a new path for each replacement and stores a bounded WebP', async () => {
  const png = await sharp({
    create: { width: 1600, height: 800, channels: 3, background: 'white' },
  })
    .png()
    .toBuffer();
  const cover = `data:image/png;base64,${png.toString('base64')}`;
  const first = await prepareImage(cover);
  expect(first.path).toMatch(/^\/classes\/images\/[\da-f-]+\.webp$/);
  expect((await prepareImage(cover)).path).not.toBe(first.path);
  expect(await sharp(first.bytes).metadata()).toMatchObject({ format: 'webp', width: 1280 });
});
