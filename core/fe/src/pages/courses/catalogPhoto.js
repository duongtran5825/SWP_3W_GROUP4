import badminton from '@/assets/rooms/badminton.webp';
import boxing from '@/assets/rooms/boxing.webp';
import gym from '@/assets/rooms/gym.webp';
import yoga from '@/assets/rooms/yoga.webp';
import shuttle from '@/assets/subjects/badminton.webp';
import gloves from '@/assets/subjects/boxing.webp';
import fitness from '@/assets/subjects/fitness.webp';
import weights from '@/assets/subjects/gym.webp';
import yogaClass from '@/assets/subjects/yoga.webp';

const roomPhotos = { badminton, boxing, yoga, fitness: gym, gym };
const subjectPhotos = {
  badminton: shuttle,
  boxing: gloves,
  yoga: yogaClass,
  fitness,
  gym: weights,
};

function normalizeLabel(label) {
  return (label ?? '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

export function catalogPhoto(item, isRoom) {
  const photos = isRoom ? roomPhotos : subjectPhotos;
  for (const label of [item.name, item.roomType?.name]) {
    const text = normalizeLabel(label);
    if (/cau long|badminton/.test(text)) return photos.badminton;
    if (/boxing|vo thuat|muay|kickbox/.test(text)) return photos.boxing;
    if (/yoga|pilates|studio/.test(text)) return photos.yoga;
    if (/fitness|the hinh/.test(text)) return photos.fitness;
    if (/gym|tu tap/.test(text)) return photos.gym;
  }
  return photos.gym;
}
