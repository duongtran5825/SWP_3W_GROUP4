import sharp from 'sharp';
import { expect, it, vi } from 'vitest';
import { saveProfile } from './profile.service.js';
import { updatePhoto } from './profile-avatar.service.js';

vi.mock('./profile.service.js', () => ({ saveProfile: vi.fn() }));
vi.mock('../../config/db.js', () => ({
  prisma: {
    user: { findUniqueOrThrow: async () => ({ email: 'coach@example.test' }) },
    coachProfile: { findUnique: async () => ({ userId: 7 }) },
  },
}));

it.each(['avatar', 'cover'])('updates only the signed-in coach’s %s', async (kind) => {
  const file = await sharp({
    create: { width: 50, height: 30, channels: 3, background: 'blue' },
  })
    .png()
    .toBuffer();
  await updatePhoto(kind, file, 'image/png', { id: 7 });
  expect(saveProfile).toHaveBeenLastCalledWith(
    'coachProfile',
    7,
    { [kind + 'Data']: expect.any(Buffer), [kind + 'Mime']: 'image/webp' },
    { id: 7 },
  );
});

it('rejects corrupt photos before writing', async () => {
  saveProfile.mockClear();
  await expect(
    updatePhoto('cover', Buffer.from('broken'), 'image/jpeg', { id: 7 }),
  ).rejects.toMatchObject({ statusCode: 400 });
  expect(saveProfile).not.toHaveBeenCalled();
});
